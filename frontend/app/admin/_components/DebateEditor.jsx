"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../_lib/api";
import { Spinner, useToast } from "./ui";
import { ImageField } from "./MediaPicker";

const css = `
.de{max-width:900px;display:flex;flex-direction:column;gap:18px}
.de-step{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:14px}
.de-h{display:flex;align-items:center;gap:12px}
.de-h b{width:28px;height:28px;border-radius:50%;background:var(--gold);color:var(--ink);display:grid;place-items:center;font-size:13px;flex-shrink:0}
.de-h h2{font-family:var(--serif);font-size:20px}
.de-h small{font-size:13px;color:var(--muted);margin-left:auto;text-align:right}
.de-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.de-three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}
.de-err{font-size:12px;color:#B3261E;font-weight:600}
.de-input-err{border-color:#B3261E !important}
.de-help{font-size:13px;line-height:1.6;padding:12px 14px;border-radius:12px;background:var(--cream)}
.de-help ol{padding-left:18px;margin-top:4px}
.de-preview{border:1px solid var(--line);border-radius:14px;width:100%;max-width:520px;height:460px;background:#fff}
.de-ok{color:#1E5E22;font-weight:600;font-size:13px}
.de-warn{font-size:13px;line-height:1.55;padding:12px 14px;border-radius:12px;background:#FFF4D6;color:#6B4A00}
.de-bad{font-size:13px;line-height:1.55;padding:12px 14px;border-radius:12px;background:#FBE9E7;color:#8C1D18}
.de-check{display:flex;gap:10px;align-items:flex-start;font-size:14px;font-weight:600;cursor:pointer}
.de-check input{margin-top:3px;width:18px;height:18px}
.de-item{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--cream);display:flex;flex-direction:column;gap:10px}
.de-item-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.de-item-bar select,.de-item-bar input{width:auto;flex:1;min-width:140px;background:var(--white)}
.de-item textarea{background:var(--white)}
.de-shots{display:flex;flex-direction:column;gap:12px}
.de-bar{position:sticky;bottom:0;z-index:20;background:var(--white);border:1px solid var(--line);border-radius:20px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;box-shadow:0 -6px 24px rgba(31,19,17,.06)}
.de-bar select{width:auto}
@media (max-width: 700px){.de-two,.de-three{grid-template-columns:1fr}.de-step{padding:18px}}
`;

/* India time <-> the datetime-local input */
const toInput = (iso) => {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
};
const fromInput = (v) => (v ? `${v}:00+05:30` : "");

/* Same rules as the backend (backend/src/lib/linkedin.js) — only for the live preview */
function embedOf(input) {
  const s = String(input || "").trim();
  const src = s.match(/src=["']([^"']+)["']/i)?.[1] || s;
  try {
    const u = new URL(src);
    if (!/(^|\.)linkedin\.com$/i.test(u.hostname)) return "";
    const t = decodeURIComponent(u.pathname + u.search);
    const urn = t.match(/urn:li:(share|ugcPost|activity):(\d{10,25})/i);
    if (urn) return `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`;
    const a = t.match(/activity-(\d{10,25})/i);
    return a ? `https://www.linkedin.com/embed/feed/update/urn:li:activity:${a[1]}` : "";
  } catch {
    return "";
  }
}

const EMPTY = {
  title: "",
  slug: "",
  sideA: "For",
  sideB: "Against",
  topic: "",
  linkedin: "",
  startAt: "",
  durationMin: 60,
  platform: "meet",
  autoMeet: false,
  meetLink: "",
  seatLimit: 0,
  status: "draft",
  highlights: [],
  screenshots: [],
  coverImage: "",
  recordingUrl: "",
  summary: "",
};

export default function DebateEditor({ id, onLoaded }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState(id ? null : EMPTY);
  const [meta, setMeta] = useState(null); // saved debate (meetLink, calendarError, phase…)
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [cal, setCal] = useState(null); // Google Calendar connection (Admin -> Settings)
  const [site, setSite] = useState("");
  const loadedRef = useRef(onLoaded); // a ref, so a new callback each render doesn't reload the debate
  loadedRef.current = onLoaded;

  useEffect(() => {
    setSite(window.location.origin);
    api
      .get("/calendar")
      .then((c) => {
        setCal(c);
        // New debate + calendar connected: make the Meet link automatically by default
        if (!id && c.connected) setF((x) => (x && !x.meetLink ? { ...x, autoMeet: true } : x));
      })
      .catch(() => setCal(null));
    if (!id) return;
    api
      .get(`/debates/${id}`)
      .then((d) => {
        const x = d.debate;
        setMeta(x);
        loadedRef.current?.(d);
        setF({
          title: x.title,
          slug: x.slug,
          sideA: x.sideA,
          sideB: x.sideB,
          topic: x.topic,
          linkedin: x.linkedinUrl || "",
          startAt: toInput(x.startAt),
          durationMin: x.durationMin,
          platform: x.platform,
          autoMeet: Boolean(x.autoMeet),
          meetLink: x.meetLink || "",
          seatLimit: x.seatLimit,
          status: x.status,
          highlights: x.highlights || [],
          screenshots: x.screenshots || [],
          coverImage: x.coverImage || "",
          recordingUrl: x.recordingUrl || "",
          summary: x.summary || "",
        });
      })
      .catch((e) => toast(e.message, "error"));
  }, [id, toast]);

  if (!f) return <Spinner />;

  const set = (k) => (e) => {
    const v = e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e;
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const setItem = (list, i, k, v) => setF((x) => ({ ...x, [list]: x[list].map((it, j) => (j === i ? { ...it, [k]: v } : it)) }));
  const removeItem = (list, i) => setF((x) => ({ ...x, [list]: x[list].filter((_, j) => j !== i) }));

  const embed = embedOf(f.linkedin);
  const meet = f.platform === "meet";
  const auto = meet && f.autoMeet; // the Meet link + invites come from Google Calendar

  const syncNow = async () => {
    setSyncing(true);
    try {
      await api.post(`/debates/${id}/sync-calendar`);
      const d = await api.get(`/debates/${id}`);
      setMeta(d.debate);
      setF((x) => ({ ...x, meetLink: d.debate.meetLink || "" }));
      toast(d.debate.meetLink ? "Google Calendar is up to date" : "Synced");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSyncing(false);
    }
  };

  const save = async (statusOverride) => {
    const payload = { ...f, autoMeet: auto, status: statusOverride || f.status, startAt: fromInput(f.startAt), durationMin: Number(f.durationMin), seatLimit: Number(f.seatLimit) || 0 };
    const er = {};
    if (!payload.title.trim()) er.title = "Give the debate a title.";
    if (!f.startAt) er.startAt = "Pick the date and time.";
    if (Object.keys(er).length) {
      setErrors(er);
      toast("Please fill the highlighted fields", "error");
      return;
    }
    setSaving(true);
    try {
      const d = id ? await api.put(`/debates/${id}`, payload) : await api.post("/debates", payload);
      toast(payload.status === "published" ? "Debate is live on the website" : payload.status === "cancelled" ? "Debate cancelled" : "Draft saved");
      if (d.calendar?.error) toast(d.calendar.error, "error");
      if (!id) router.replace(`/admin/debates/${d.debate.id}`);
      else {
        setMeta(d.debate);
        setF((x) => ({ ...x, status: payload.status, slug: d.debate.slug, meetLink: payload.autoMeet ? d.debate.meetLink || "" : d.debate.meetLink || x.meetLink }));
      }
    } catch (e) {
      if (e.data?.errors) setErrors(e.data.errors);
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const pageUrl = `${site}/debates/${meta?.slug || f.slug || "…"}`;

  return (
    <div className="de">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="de-step">
        <div className="de-h">
          <b>1</b>
          <h2>Title &amp; sides</h2>
        </div>
        <div className="a-field">
          <label>Debate title</label>
          <input className={`a-input${errors.title ? " de-input-err" : ""}`} value={f.title} onChange={set("title")} placeholder="Will AI create more jobs than it takes?" />
          {errors.title ? <span className="de-err">{errors.title}</span> : null}
        </div>
        <div className="de-two">
          <div className="a-field">
            <label>Side A name</label>
            <input className="a-input" value={f.sideA} onChange={set("sideA")} placeholder="For" />
          </div>
          <div className="a-field">
            <label>Side B name</label>
            <input className="a-input" value={f.sideB} onChange={set("sideB")} placeholder="Against" />
          </div>
        </div>
        <div className="a-field">
          <label>Page link</label>
          <input className="a-input" value={f.slug} onChange={set("slug")} placeholder="Made from the title if left empty" />
          <small>{pageUrl} — put this link in your LinkedIn post.</small>
        </div>
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>2</b>
          <h2>The question</h2>
          <small>Shown at the top of the debate page</small>
        </div>
        <textarea className="a-input" rows={5} value={f.topic} onChange={set("topic")} placeholder="Explain the topic in a few lines…" />
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>3</b>
          <h2>LinkedIn post</h2>
          <small>Must be a public post</small>
        </div>
        <div className="de-help">
          On LinkedIn open the post → <b>•••</b> → <b>Embed this post</b> → copy the code, and paste it here. Or simply paste the post link.
        </div>
        <textarea
          className={`a-input${errors.linkedin ? " de-input-err" : ""}`}
          rows={3}
          value={f.linkedin}
          onChange={set("linkedin")}
          placeholder="https://www.linkedin.com/posts/…   or   <iframe src=&quot;https://www.linkedin.com/embed/…&quot;>"
        />
        {errors.linkedin ? <span className="de-err">{errors.linkedin}</span> : null}
        {f.linkedin ? (
          embed ? (
            <>
              <span className="de-ok">✓ Post found — preview:</span>
              <iframe className="de-preview" src={embed} title="LinkedIn post preview" />
            </>
          ) : (
            <span className="de-err">Couldn’t find a post in that — paste the “Embed this post” code instead.</span>
          )
        ) : null}
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>4</b>
          <h2>When</h2>
          <small>India time (IST)</small>
        </div>
        <div className="de-two">
          <div className="a-field">
            <label>Date &amp; time</label>
            <input type="datetime-local" className={`a-input${errors.startAt ? " de-input-err" : ""}`} value={f.startAt} onChange={set("startAt")} />
            {errors.startAt ? <span className="de-err">{errors.startAt}</span> : null}
          </div>
          <div className="a-field">
            <label>Duration</label>
            <select className="a-input" value={f.durationMin} onChange={set("durationMin")}>
              {[30, 45, 60, 90, 120, 180].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
            {meet && Number(f.durationMin) > 60 ? <small>Free Gmail Meet calls with 3+ people stop at 60 minutes — longer needs Google Workspace.</small> : null}
          </div>
        </div>
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>5</b>
          <h2>Meeting link</h2>
          <small>{auto ? "Made automatically by Google Calendar" : "Add it any time — e.g. once the Google Meet is created"}</small>
        </div>
        <div className="de-two">
          <div className="a-field">
            <label>Platform</label>
            <select className="a-input" value={f.platform} onChange={set("platform")}>
              <option value="meet">Google Meet</option>
              <option value="zoom">Zoom</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="a-field">
            <label>Speaker seats (both sides)</label>
            <input type="number" min={0} className="a-input" value={f.seatLimit} onChange={set("seatLimit")} />
            <small>0 = no limit. Listeners are never limited.</small>
          </div>
        </div>
        {meet && cal?.connected ? (
          <label className="de-check">
            <input
              type="checkbox"
              checked={Boolean(f.autoMeet)}
              onChange={(e) => {
                const on = e.target.checked;
                // Turning it off: the Google link stops working once the event is removed, so start with an empty box
                setF((x) => ({ ...x, autoMeet: on, meetLink: !on && meta?.autoMeet && x.meetLink === meta?.meetLink ? "" : x.meetLink }));
              }}
            />
            <span>
              Create the Google Meet link automatically
              <small style={{ display: "block", fontWeight: 400, color: "var(--muted)", marginTop: 2 }}>
                From {cal.email}&apos;s Google Calendar. Everyone who joins gets the calendar invite and reminders from Google.
              </small>
            </span>
          </label>
        ) : null}
        {auto ? (
          <div className="a-field">
            <label>Meeting link</label>
            <input className="a-input" value={meta?.autoMeet ? meta?.meetLink || "" : ""} readOnly placeholder="Created by Google when you publish" />
            <small>
              {meta?.autoMeet && meta?.meetLink
                ? "Made by Google Calendar. Only people who joined see it on the debate page, from 30 minutes before the start."
                : "Google makes the Meet link when the debate is published, and keeps the invite up to date when the time changes."}
            </small>
          </div>
        ) : (
          <div className="a-field">
            <label>Meeting link</label>
            <input
              className={`a-input${errors.meetLink ? " de-input-err" : ""}`}
              value={f.meetLink}
              onChange={set("meetLink")}
              placeholder={f.platform === "zoom" ? "https://zoom.us/j/…" : "https://meet.google.com/abc-defg-hij"}
            />
            {errors.meetLink ? (
              <span className="de-err">{errors.meetLink}</span>
            ) : (
              <small>
                Only people who joined see it on the debate page, from 30 minutes before the start.
                {meta?.meetLinkUpdatedAt ? ` Link added on ${new Date(meta.meetLinkUpdatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}.` : ""}
              </small>
            )}
          </div>
        )}
        {auto && meta?.autoMeet && meta?.calendarError ? <div className="de-warn">{meta.calendarError}</div> : null}
        {auto && id && meta?.autoMeet && meta?.status === "published" ? (
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" style={{ alignSelf: "flex-start" }} onClick={syncNow} disabled={syncing}>
            {syncing ? "Syncing…" : "Sync Google Calendar now"}
          </button>
        ) : null}
        {!auto && f.status === "published" && !f.meetLink ? (
          <div className="de-warn">No meeting link yet — people can still join; add the link before the debate starts.</div>
        ) : null}
        {auto ? null : (
          <div className="de-help">
            {meet && cal && !cal.connected ? (
              <>
                Want Google to make the Meet link and send the invites? Connect Google Calendar in <a href="/admin/settings">Settings</a>.{" "}
              </>
            ) : null}
            To invite people by hand: create the Meet event in your Google Calendar, then use <b>“Copy all emails”</b> in “Who joined” below and paste them as guests.
          </div>
        )}
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>6</b>
          <h2>From LinkedIn — top comments</h2>
          <small>Optional · copy good comments here</small>
        </div>
        {f.highlights.map((h, i) => (
          <div className="de-item" key={h._id || i}>
            <div className="de-item-bar">
              <input className="a-input" value={h.name} onChange={(e) => setItem("highlights", i, "name", e.target.value)} placeholder="Name" />
              <select className="a-input" value={h.side} onChange={(e) => setItem("highlights", i, "side", e.target.value)}>
                <option value="a">{f.sideA || "Side A"}</option>
                <option value="b">{f.sideB || "Side B"}</option>
                <option value="neutral">Neutral</option>
              </select>
              <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => removeItem("highlights", i)}>
                Remove
              </button>
            </div>
            <textarea className="a-input" rows={3} value={h.text} onChange={(e) => setItem("highlights", i, "text", e.target.value)} placeholder="The comment…" />
            <input className="a-input" style={{ background: "var(--white)" }} value={h.url} onChange={(e) => setItem("highlights", i, "url", e.target.value)} placeholder="Link to the comment on LinkedIn (optional)" />
          </div>
        ))}
        <div>
          <button
            type="button"
            className="a-btn a-btn--ghost a-btn--sm"
            onClick={() => setF((x) => ({ ...x, highlights: [...x.highlights, { name: "", side: "a", text: "", url: "" }] }))}
          >
            + Add a comment
          </button>
        </div>
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>7</b>
          <h2>Comment screenshots</h2>
          <small>Optional</small>
        </div>
        <div className="de-shots">
          {f.screenshots.map((s, i) => (
            <div className="de-item" key={s._id || i}>
              <ImageField value={s.url} onChange={(v) => (v ? setItem("screenshots", i, "url", v) : removeItem("screenshots", i))} size="md" />
              <input className="a-input" style={{ background: "var(--white)" }} value={s.caption} onChange={(e) => setItem("screenshots", i, "caption", e.target.value)} placeholder="Caption (optional)" />
            </div>
          ))}
          <ImageField
            label={f.screenshots.length ? "Add another screenshot" : "Add a screenshot"}
            value=""
            onChange={(v) => v && setF((x) => ({ ...x, screenshots: [...x.screenshots, { url: v, caption: "" }] }))}
            size="sm"
          />
        </div>
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>8</b>
          <h2>Cover image</h2>
          <small>Optional · shown on the debates list</small>
        </div>
        <ImageField value={f.coverImage} onChange={set("coverImage")} size="lg" />
      </section>

      <section className="de-step">
        <div className="de-h">
          <b>9</b>
          <h2>After the debate</h2>
          <small>Shown once it has finished</small>
        </div>
        <div className="a-field">
          <label>Recording link</label>
          <input className="a-input" value={f.recordingUrl} onChange={set("recordingUrl")} placeholder="https://youtube.com/… or Google Drive link" />
        </div>
        <div className="a-field">
          <label>Summary</label>
          <textarea className="a-input" rows={4} value={f.summary} onChange={set("summary")} placeholder="What came out of it, the strongest points on each side…" />
        </div>
      </section>

      <div className="de-bar">
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <select className="a-input" value={f.status} onChange={set("status")} aria-label="Status">
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (on the website)</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {meta?.slug && meta.status !== "draft" ? (
            <a href={`/debates/${meta.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost a-btn--sm">
              View page ↗
            </a>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {f.status !== "published" ? (
            <button type="button" className="a-btn a-btn--gold" disabled={saving} onClick={() => save("published")}>
              {saving ? "Saving…" : "Publish"}
            </button>
          ) : null}
          <button type="button" className="a-btn" disabled={saving} onClick={() => save()}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
