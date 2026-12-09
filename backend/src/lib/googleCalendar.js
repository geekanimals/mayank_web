import crypto from "node:crypto";
import { config } from "../config.js";
import { CalendarConnection } from "../models/CalendarConnection.js";
import { Debate } from "../models/Debate.js";
import { DebateParticipant } from "../models/DebateParticipant.js";

/*
  Google Calendar + Meet for debates.

  Admin connects one Google account once (Admin -> Settings). After that, for every
  published debate we keep ONE Calendar event in that account:
    - the event has a Google Meet link (created by Google)
    - everyone who joined the debate on the website is a guest, so Google sends them
      the invite, puts it in their calendar and reminds them
    - leaving / being removed takes them off the event; changing the time updates everyone
  Guests can't see each other's emails.

  Needs CALENDAR_CLIENT_ID / SECRET (that Gmail's own Google Cloud OAuth client) and
  CALENDAR_ACCOUNT_EMAIL (the only account that may be connected).
*/

export const CALENDAR_SCOPES = "openid email https://www.googleapis.com/auth/calendar.events";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

/* ---------- refresh token, encrypted at rest (AES-256-GCM, key from JWT_SECRET) ---------- */
const key = () => crypto.createHash("sha256").update(`calendar:${config.jwtSecret}`).digest();

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(String(text), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

function decrypt(payload) {
  const [iv, tag, enc] = String(payload || "").split(".").map((s) => Buffer.from(s, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

/* ---------- connection ---------- */
export async function connectionStatus() {
  const c = await CalendarConnection.findOne({ key: "google" }).select("+refreshTokenEnc");
  const wrong = Boolean(c?.refreshTokenEnc && config.calendar.accountEmail && c.email && c.email.toLowerCase() !== config.calendar.accountEmail);
  return {
    connected: Boolean(c?.refreshTokenEnc) && !wrong,
    email: c?.email || "",
    connectedAt: c?.connectedAt || null,
    requiredEmail: config.calendar.accountEmail,
    wrongAccount: wrong, // .env now asks for a different account than the one connected
    configured: Boolean(config.calendar.clientId && config.calendar.clientSecret && config.calendar.accountEmail),
    missing: [
      !config.calendar.clientId && "CALENDAR_CLIENT_ID",
      !config.calendar.clientSecret && "CALENDAR_CLIENT_SECRET",
      !config.calendar.accountEmail && "CALENDAR_ACCOUNT_EMAIL",
    ].filter(Boolean),
  };
}

export async function saveConnection(email, refreshToken) {
  await CalendarConnection.findOneAndUpdate(
    { key: "google" },
    { $set: { email, refreshTokenEnc: encrypt(refreshToken), connectedAt: new Date() } },
    { upsert: true }
  );
  cachedToken = null;
}

export async function disconnect() {
  const c = await CalendarConnection.findOne({ key: "google" }).select("+refreshTokenEnc");
  if (c?.refreshTokenEnc) {
    try {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(decrypt(c.refreshTokenEnc))}`, { method: "POST" });
    } catch {
      /* removing it locally is what matters */
    }
  }
  await CalendarConnection.deleteOne({ key: "google" });
  cachedToken = null;
}

/* ---------- access token (cached until shortly before it expires) ---------- */
let cachedToken = null;

class CalendarError extends Error {}

async function accessToken() {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.value;
  const c = await CalendarConnection.findOne({ key: "google" }).select("+refreshTokenEnc");
  if (!c?.refreshTokenEnc) throw new CalendarError("Google Calendar is not connected (Admin → Settings).");
  if (config.calendar.accountEmail && c.email && c.email.toLowerCase() !== config.calendar.accountEmail) {
    throw new CalendarError(`The connected calendar (${c.email}) isn't ${config.calendar.accountEmail} — reconnect it in Settings.`);
  }
  let refresh;
  try {
    refresh = decrypt(c.refreshTokenEnc);
  } catch {
    throw new CalendarError("Google Calendar connection can't be read — please reconnect it in Settings.");
  }
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.calendar.clientId,
      client_secret: config.calendar.clientSecret,
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.access_token) {
    if (data.error === "invalid_grant") throw new CalendarError("Google Calendar access expired or was removed — please reconnect it in Settings.");
    throw new CalendarError(`Google Calendar error: ${data.error_description || data.error || r.status}`);
  }
  cachedToken = { value: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
  return cachedToken.value;
}

async function gcal(method, url, body) {
  const token = await accessToken();
  const r = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 204) return { status: 204, data: null };
  const data = await r.json().catch(() => null);
  return { status: r.status, data };
}

/* ---------- the event for one debate ---------- */
function eventBody(debate, attendees) {
  const site = config.frontendOrigins[0] || "";
  const start = new Date(debate.startAt);
  const end = new Date(start.getTime() + (debate.durationMin || 60) * 60 * 1000);
  const description = [
    debate.topic ? debate.topic.slice(0, 1500) : "",
    "",
    `${debate.sideA} vs ${debate.sideB}`,
    `Debate page: ${site}/debates/${debate.slug}`,
    debate.linkedinUrl ? `LinkedIn post: ${debate.linkedinUrl}` : "",
    "",
    "You're getting this because you joined this debate on mayankagarwal.org.",
  ]
    .filter((l, i, a) => l || a[i - 1])
    .join("\n");
  return {
    summary: `Debate: ${debate.title}`,
    description,
    start: { dateTime: start.toISOString(), timeZone: "Asia/Kolkata" },
    end: { dateTime: end.toISOString(), timeZone: "Asia/Kolkata" },
    attendees: attendees.map((email) => ({ email })),
    guestsCanSeeOtherGuests: false,
    guestsCanInviteOthers: false,
    guestsCanModify: false,
    reminders: { useDefault: false, overrides: [{ method: "email", minutes: 24 * 60 }, { method: "popup", minutes: 30 }] },
  };
}

/* One sync at a time per debate (two people joining at once must not overwrite each other) */
const queues = new Map();
export function syncDebateCalendar(debateId) {
  const id = String(debateId);
  const prev = queues.get(id) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => doSync(id));
  queues.set(id, next);
  next.finally(() => {
    if (queues.get(id) === next) queues.delete(id);
  });
  return next;
}

async function doSync(id) {
  const debate = await Debate.findById(id);
  if (!debate) return { skipped: "missing" };
  const status = await connectionStatus();

  try {
    // Cancelled / back to draft / Meet turned off: remove the event so guests are told
    if (debate.calendarEventId && status.connected && (debate.status !== "published" || !debate.autoMeet)) {
      await gcal("DELETE", `${API}/${encodeURIComponent(debate.calendarEventId)}?sendUpdates=all`);
      debate.calendarEventId = "";
      if (debate.autoMeet) debate.meetLink = "";
      await DebateParticipant.updateMany({ debate: debate._id }, { $set: { calendarAdded: false } });
    }
    if (debate.status !== "published" || !debate.autoMeet) {
      debate.calendarError = "";
      await debate.save();
      return { skipped: debate.status };
    }
    if (!status.connected) {
      debate.calendarError = "Google Calendar isn't connected yet — connect it in Admin → Settings to create the Meet link and invites.";
      await debate.save();
      return { skipped: "not_connected" };
    }

    const parts = await DebateParticipant.find({ debate: debate._id }).populate("user", "email");
    const emails = [...new Set(parts.map((p) => p.user?.email).filter(Boolean))];
    const body = eventBody(debate, emails);

    let event = null;
    if (debate.calendarEventId) {
      const r = await gcal("PATCH", `${API}/${encodeURIComponent(debate.calendarEventId)}?sendUpdates=all&conferenceDataVersion=1`, body);
      if (r.status === 404 || r.status === 410 || r.data?.status === "cancelled") debate.calendarEventId = ""; // deleted in Calendar: make a new one
      else if (r.status >= 400) throw new CalendarError(r.data?.error?.message || `Google Calendar error ${r.status}`);
      else event = r.data;
    }
    if (!debate.calendarEventId) {
      const r = await gcal("POST", `${API}?sendUpdates=all&conferenceDataVersion=1`, {
        ...body,
        conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
      });
      if (r.status >= 400) throw new CalendarError(r.data?.error?.message || `Google Calendar error ${r.status}`);
      event = r.data;
      debate.calendarEventId = event.id;
    }

    const meet = event?.hangoutLink || event?.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")?.uri || "";
    if (meet) {
      debate.meetLink = meet;
      debate.platform = "meet";
    }
    debate.calendarError = meet ? "" : "Calendar event created, but Google didn't return a Meet link yet. Press “Sync Google Calendar” in a minute.";
    await debate.save();
    await DebateParticipant.updateMany({ debate: debate._id }, { $set: { calendarAdded: true } });
    return { ok: true, meetLink: debate.meetLink, guests: emails.length };
  } catch (err) {
    debate.calendarError = err instanceof CalendarError ? err.message : `Google Calendar error: ${err.message}`;
    await debate.save().catch(() => {});
    console.warn("! Calendar sync failed:", debate.calendarError);
    return { error: debate.calendarError };
  }
}
