import crypto from "node:crypto";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { checkCredentials, setSession, clearSession, readSession, requireAdmin, csrfGuard } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { config } from "../../config.js";
import { Post } from "../../models/Post.js";
import { Contact } from "../../models/Contact.js";
import { Subscriber } from "../../models/Subscriber.js";
import { Media } from "../../models/Media.js";
import { User } from "../../models/User.js";
import { mailStatus, sendTestEmail } from "../../lib/mailer.js";
import { asyncHandler } from "../../lib/utils.js";
import postsRouter from "./posts.js";
import contactsRouter from "./contacts.js";
import subscribersRouter from "./subscribers.js";
import mediaRouter from "./media.js";
import settingsRouter from "./settings.js";
import usersRouter from "./users.js";
import debatesRouter from "./debates.js";
import { siteOrigin, b64url } from "../../lib/site.js";
import { CALENDAR_SCOPES, saveConnection, connectionStatus, disconnect, syncDebateCalendar } from "../../lib/googleCalendar.js";
import { Debate } from "../../models/Debate.js";

const router = Router();

/* Every admin request that changes data needs the admin header + an allowed Origin */
router.use(csrfGuard);

/* ---------- Auth (credentials from .env only) ---------- */
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many login attempts. Try again in 15 minutes." });

/* Second limit across ALL visitors, so changing IP doesn't allow guessing */
const failed = { count: 0, reset: Date.now() + 15 * 60 * 1000 };
const MAX_FAILED_GLOBAL = 30;

router.post("/login", loginLimiter, async (req, res) => {
  if (Date.now() > failed.reset) {
    failed.count = 0;
    failed.reset = Date.now() + 15 * 60 * 1000;
  }
  if (failed.count >= MAX_FAILED_GLOBAL) {
    return res.status(429).json({ error: "Login is locked for a few minutes because of too many failed attempts." });
  }
  const { email, password } = req.body || {};
  if (!checkCredentials(email, password)) {
    failed.count += 1;
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return res.status(401).json({ error: "Wrong email or password" });
  }
  setSession(res);
  res.json({ ok: true, email: config.admin.email, siteUrl: config.frontendOrigins[0] || "" });
});

router.post("/logout", (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get("/me", (req, res) => {
  const s = readSession(req);
  if (!s) return res.status(401).json({ error: "Please log in" });
  res.json({ email: s.sub, siteUrl: config.frontendOrigins[0] || "" });
});

/* ---------- Google Calendar connection (creates the debate Meet links + invites) ----------
   The callback comes back from Google, where the admin cookie (SameSite=Strict) isn't sent,
   so a short signed cookie set by /calendar/connect proves it's the same admin. */
const CAL_FLOW = "ma_cal";
const calCookie = () => ({ httpOnly: true, sameSite: "lax", secure: config.isProd, path: "/" });
const calBack = (res, q) => res.redirect(302, `/admin/settings?calendar=${q}`);

router.get("/calendar/connect", (req, res) => {
  if (!readSession(req)) return res.redirect(302, "/admin/login?next=/admin/settings");
  if (!config.calendar.clientId || !config.calendar.clientSecret || !config.calendar.accountEmail) return calBack(res, "not_configured");
  const state = b64url(crypto.randomBytes(24));
  const redirectUri = `${siteOrigin(req)}/backend/admin/calendar/callback`;
  res.cookie(CAL_FLOW, jwt.sign({ s: state, r: redirectUri }, config.jwtSecret, { expiresIn: "10m", algorithm: "HS256" }), {
    ...calCookie(),
    maxAge: 10 * 60 * 1000,
  });
  const params = new URLSearchParams({
    client_id: config.calendar.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: CALENDAR_SCOPES,
    access_type: "offline", // gives a refresh token so it keeps working
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  params.set("login_hint", config.calendar.accountEmail); // opens the right account
  res.redirect(302, `https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

router.get(
  "/calendar/callback",
  asyncHandler(async (req, res) => {
    let flow;
    try {
      flow = jwt.verify(String(req.cookies?.[CAL_FLOW] || ""), config.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      return calBack(res, "expired");
    }
    res.clearCookie(CAL_FLOW, calCookie());
    if (req.query.error) return calBack(res, "cancelled");
    const state = String(req.query.state || "");
    if (state.length !== flow.s.length || !crypto.timingSafeEqual(Buffer.from(state), Buffer.from(flow.s))) return calBack(res, "failed");

    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(req.query.code || ""),
        client_id: config.calendar.clientId,
        client_secret: config.calendar.clientSecret,
        redirect_uri: flow.r,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await r.json().catch(() => ({}));
    if (!r.ok || !tokens.refresh_token) {
      console.warn("! Calendar connect failed:", tokens.error || r.status, tokens.error_description || "");
      return calBack(res, "failed");
    }
    if (!String(tokens.scope || "").includes("calendar.events")) return calBack(res, "no_calendar_permission");
    let email = "";
    try {
      const u = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
      email = (await u.json()).email || "";
    } catch {
      /* the email is only for display */
    }
    // Only the account set in CALENDAR_ACCOUNT_EMAIL may be connected
    if (email.toLowerCase() !== config.calendar.accountEmail) {
      try {
        await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(tokens.refresh_token)}`, { method: "POST" });
      } catch {
        /* not stored anyway */
      }
      return calBack(res, "wrong_account");
    }
    await saveConnection(email, tokens.refresh_token);

    // Create the Meet / invites for debates that were waiting for this
    const waiting = await Debate.find({ status: "published", autoMeet: true, startAt: { $gt: new Date(Date.now() - 6 * 3600 * 1000) } }).select("_id");
    for (const d of waiting) await syncDebateCalendar(d._id);
    calBack(res, "connected");
  })
);

/* Everything below needs a logged-in admin */
router.use(requireAdmin);

router.get(
  "/calendar",
  asyncHandler(async (req, res) => res.json(await connectionStatus()))
);

router.post(
  "/calendar/disconnect",
  asyncHandler(async (req, res) => {
    await disconnect();
    res.json({ ok: true });
  })
);

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const [posts, published, drafts, messages, unread, subscribers, media, latest, users, debatesUpcoming] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: "published" }),
      Post.countDocuments({ status: "draft" }),
      Contact.countDocuments(),
      Contact.countDocuments({ status: "new" }),
      Subscriber.countDocuments(),
      Media.countDocuments(),
      Contact.find().sort({ createdAt: -1 }).limit(5),
      User.countDocuments(),
      Debate.countDocuments({ status: "published", startAt: { $gt: new Date() } }),
    ]);
    res.json({ counts: { posts, published, drafts, messages, unread, subscribers, media, users, debatesUpcoming }, latest, mail: mailStatus() });
  })
);

router.post(
  "/test-email",
  asyncHandler(async (req, res) => {
    try {
      await sendTestEmail();
      res.json({ ok: true, to: config.smtp.contactTo });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  })
);

router.use("/posts", postsRouter);
router.use("/contacts", contactsRouter);
router.use("/subscribers", subscribersRouter);
router.use("/media", mediaRouter);
router.use("/settings", settingsRouter);
router.use("/users", usersRouter);
router.use("/debates", debatesRouter);

export default router;
