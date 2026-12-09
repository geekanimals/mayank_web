"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchDebate,
  fetchDebateMe,
  joinDebate,
  leaveDebate,
  fmtDebateDate,
  countdown,
  PHASE_LABEL,
  PLATFORM_LABEL,
} from "@/app/lib/debates";

const css = `
.dr-hero{background:var(--paper);padding:60px 0 36px}
.dr-crumb{font-size:13px;font-weight:600;margin-bottom:18px}
.dr-crumb a{text-decoration:underline;text-underline-offset:2px}
.dr-badges{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.dr-badge{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:700;background:#FFFFFF;border:1px solid var(--line)}
.dr-badge.live{background:#C62828;border-color:#C62828;color:#fff}
.dr-badge.live::before{content:"";width:8px;height:8px;border-radius:50%;background:#fff;animation:drp 1.2s ease-in-out infinite}
.dr-badge.upcoming{background:#0A0A0A;border-color:#0A0A0A;color:#DFF69C}
.dr-badge.cancelled{background:#EDF0E5}
@keyframes drp{50%{opacity:.3}}
.dr-hero h1{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:clamp(34px,4.6vw,60px);line-height:1.1;max-width:980px}
.dr-meta{display:flex;gap:10px 26px;flex-wrap:wrap;margin-top:18px;font-size:15px;font-weight:600}
.dr-meta span{display:inline-flex;align-items:center;gap:8px}
.dr-meta i{width:8px;height:8px;background:#DFF69C;transform:rotate(45deg);display:inline-block}
.dr-vs{display:flex;align-items:stretch;gap:12px;margin-top:26px;max-width:720px}
.dr-vs__side{flex:1;border-radius:18px;padding:16px 18px;display:flex;flex-direction:column;gap:4px}
.dr-vs__side.a{background:#0A0A0A;color:#fff}
.dr-vs__side.b{background:#DFF69C;color:#0A0A0A}
.dr-vs__side small{font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;opacity:.8}
.dr-vs__side b{font-family:var(--serif);font-size:24px;font-weight:600}
.dr-vs__side span{font-size:13px;font-weight:600;opacity:.85}
.dr-vs__mid{display:grid;place-items:center;font-family:var(--serif);font-size:22px;font-weight:700;color:var(--gold-deep)}

.dr-body{background:var(--paper);padding:10px 0 110px}
.dr-grid{display:grid;grid-template-columns:1fr 400px;gap:28px;align-items:start}
.dr-main{display:flex;flex-direction:column;gap:24px;min-width:0}
.dr-card{background:var(--white);border:1px solid var(--line);border-radius:24px;padding:28px}
.dr-card h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:26px;margin-bottom:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dr-card h2 small{font-family:var(--sans);font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--cream)}
.dr-topic{font-size:17px;line-height:1.75;white-space:pre-line}
.dr-li{display:flex;flex-direction:column;gap:12px;align-items:flex-start}
.dr-li iframe{width:100%;max-width:560px;height:620px;border:1px solid var(--line);border-radius:14px;background:#fff}
.dr-link{font-size:14px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.dr-hl{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dr-hl article{border-radius:18px;padding:18px;background:var(--cream);display:flex;flex-direction:column;gap:8px}
.dr-hl article.a{border-left:4px solid #0A0A0A}
.dr-hl article.b{border-left:4px solid #DFF69C}
.dr-hl header{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:700}
.dr-tag{padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#fff}
.dr-hl p{font-size:15px;line-height:1.6}
.dr-shots{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.dr-shots a{display:block;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:#fff}
.dr-shots img{display:block;width:100%;height:180px;object-fit:cover}
.dr-shots span{display:block;padding:8px 10px;font-size:12px;font-weight:600}
.dr-teams{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.dr-team h3{font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:10px;display:flex;justify-content:space-between}
.dr-person{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.dr-av{width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0;background:var(--sand);display:grid;place-items:center;font-weight:700;color:#0A0A0A}
.dr-person b{display:block;font-size:15px}
.dr-person p{font-size:14px;line-height:1.55;margin-top:2px;overflow-wrap:anywhere}
.dr-person a{font-size:12px;font-weight:700;text-decoration:underline}
.dr-none{font-size:14px;opacity:.75;padding:12px 0;border-top:1px solid var(--line)}
.dr-listeners{display:flex;align-items:center;gap:10px;margin-top:18px;font-size:14px;font-weight:600;flex-wrap:wrap}
.dr-stack{display:flex}
.dr-stack .dr-av{width:32px;height:32px;border:2px solid #fff;margin-left:-8px;font-size:12px}
.dr-stack .dr-av:first-child{margin-left:0}

.dr-side{position:sticky;top:104px;display:flex;flex-direction:column;gap:16px}
.dr-join{background:var(--white);border:2px solid #0A0A0A;border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:14px}
.dr-join h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:24px}
.dr-count{display:flex;flex-direction:column;gap:8px}
.dr-bar{display:flex;height:10px;border-radius:999px;overflow:hidden;background:#EDF0E5}
.dr-bar i{display:block;height:100%;transition:width .4s ease}
.dr-count__row{display:flex;justify-content:space-between;font-size:13px;font-weight:700}
.dr-clock{border-radius:16px;background:#0A0A0A;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.dr-clock small{font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#DFF69C}
.dr-clock b{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}
.dr-opts{display:flex;flex-direction:column;gap:8px}
.dr-opt{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);cursor:pointer;font-size:15px;font-weight:600;background:#fff;text-align:left;width:100%}
.dr-opt:hover{border-color:#0A0A0A}
.dr-opt.on{border-color:#0A0A0A;background:#F8FCEB;box-shadow:0 0 0 3px rgba(223,246,156,.35)}
.dr-opt[disabled]{opacity:.5;cursor:not-allowed}
.dr-opt i{width:18px;height:18px;border-radius:50%;border:2px solid #0A0A0A;flex-shrink:0;display:grid;place-items:center}
.dr-opt.on i::after{content:"";width:8px;height:8px;border-radius:50%;background:#0A0A0A}
.dr-opt small{margin-left:auto;font-size:12px;font-weight:600;opacity:.7}
.dr-f{display:flex;flex-direction:column;gap:6px}
.dr-f label{font-size:13px;font-weight:600}
.dr-f textarea,.dr-f input{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--cream);font-size:14px;font-family:inherit;outline:none}
.dr-f textarea{min-height:96px;resize:vertical}
.dr-f textarea:focus,.dr-f input:focus{border-color:#0A0A0A;box-shadow:0 0 0 3px rgba(223,246,156,.35)}
.dr-f small{font-size:12px;opacity:.75}
.dr-f.err input,.dr-f.err textarea{border-color:#B3261E}
.dr-note{font-size:12px;line-height:1.55;padding:12px 14px;border-radius:12px;background:var(--cream)}
.dr-err{font-size:14px;color:#B3261E;font-weight:600}
.dr-ok{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:14px;background:#E8F3E9;color:#1E5E22}
.dr-ok b{font-size:16px}
.dr-ok span{font-size:13px;line-height:1.5}
.dr-meet{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:16px;border-radius:999px;background:#1A73E8;color:#fff;font-weight:700;font-size:16px}
.dr-meet:hover{background:#1558B0}
.dr-small{display:flex;gap:10px;flex-wrap:wrap}
.dr-small button{background:none;border:0;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer;padding:0;color:#0A0A0A}
.dr-small button.danger{color:#B3261E}
.dr-share{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px}
.dr-share b{font-size:14px}
.dr-share div{display:flex;gap:8px}
.dr-share input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid var(--line);font-size:13px;background:var(--cream)}

@media (max-width: 1100px){ .dr-grid{grid-template-columns:1fr 340px} .dr-shots{grid-template-columns:repeat(2,1fr)} }
@media (max-width: 900px){
  .dr-hero{padding:32px 0 20px}
  .dr-vs__side b{font-size:19px}
  .dr-body{padding:0 0 64px}
  .dr-grid{grid-template-columns:1fr;gap:18px}
  .dr-side{position:static;order:-1}
  .dr-card{padding:20px}
  .dr-card h2{font-size:22px}
  .dr-hl,.dr-teams{grid-template-columns:1fr}
  .dr-shots{grid-template-columns:1fr 1fr}
  .dr-shots img{height:130px}
  .dr-li iframe{height:520px}
}
`;

const initial = (n) => (n || "?").trim().charAt(0).toUpperCase();

function Avatar({ p, className = "dr-av" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return p.picture ? <img className={className} src={p.picture} alt="" referrerPolicy="no-referrer" /> : <span className={className}>{initial(p.name)}</span>;
}

export default function DebateRoom({ initial: init }) {
  const [debate, setDebate] = useState(init.debate);
  const [people, setPeople] = useState(init.people || []);
  const [me, setMe] = useState(null); // null = loading
  const [now, setNow] = useState(null); // set in the browser (avoids server/browser time mismatch)
  const [form, setForm] = useState({ side: "", point: "", linkedinCommentUrl: "" });
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState({ field: null, msg: "" });
  const [notice, setNotice] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const slug = debate.slug;
  const start = new Date(debate.startAt).getTime();
  const end = start + (debate.durationMin || 60) * 60 * 1000;
  const phase =
    debate.phase === "cancelled" ? "cancelled" : now === null ? debate.phase : now < start ? "upcoming" : now < end ? "live" : "completed";
  const open = phase === "upcoming" || phase === "live";

  const refresh = useCallback(async () => {
    try {
      const d = await fetchDebate(slug);
      setDebate(d.debate);
      setPeople(d.people || []);
    } catch {
      /* keep showing what we have */
    }
  }, [slug]);

  const loadMe = useCallback(async () => {
    try {
      const m = await fetchDebateMe(slug);
      setMe(m);
      if (m.joined) setForm({ side: m.side, point: m.point || "", linkedinCommentUrl: m.linkedinCommentUrl || "" });
    } catch {
      setMe({ signedIn: false, joined: false });
    }
  }, [slug]);

  useEffect(() => {
    setShareUrl(window.location.href.split("#")[0]);
    loadMe();
    refresh(); // the page may come from a short cache; get the latest counts now
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    const r = setInterval(refresh, 20000); // live counts
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [loadMe, refresh]);

  // When the link window opens (30 min before), fetch the meeting link
  const linkWindow = now !== null && now >= start - 30 * 60 * 1000 && now <= end;
  useEffect(() => {
    if (me?.joined && linkWindow && !me.meetLink && me.hasLink) loadMe();
  }, [linkWindow, me, loadMe]);

  const counts = debate.counts || { a: 0, b: 0, listen: 0, total: 0 };
  const speakers = counts.a + counts.b;
  const pa = speakers ? Math.round((counts.a / speakers) * 100) : 50;
  const seatsFull = debate.seatLimit > 0 && debate.seatsLeft === 0;

  const teamA = useMemo(() => people.filter((p) => p.side === "a"), [people]);
  const teamB = useMemo(() => people.filter((p) => p.side === "b"), [people]);
  const listeners = useMemo(() => people.filter((p) => p.side === "listen"), [people]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.side) return setErr({ field: "side", msg: "Choose your side first." });
    setBusy(true);
    setErr({ field: null, msg: "" });
    try {
      const res = await joinDebate(slug, form);
      setEditing(false);
      setNotice(res.isNew ? "" : "Your choice was updated.");
      await Promise.all([loadMe(), refresh()]);
    } catch (ex) {
      setErr({ field: ex.field, msg: ex.message });
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    if (!window.confirm(me?.calendarInvited ? "Leave this debate? You'll be removed from the calendar invite." : "Leave this debate? Your side and point will be removed.")) return;
    setBusy(true);
    try {
      await leaveDebate(slug);
      setNotice("You left the debate.");
      setForm({ side: "", point: "", linkedinCommentUrl: "" });
      await Promise.all([loadMe(), refresh()]);
    } catch (ex) {
      setErr({ field: null, msg: ex.message });
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the field can still be copied by hand */
    }
  };

  const loginHref = `/login?next=${encodeURIComponent(`/debates/${slug}`)}`;
  const sideName = { a: debate.sideA, b: debate.sideB, listen: "Just listening" };

  const joinForm = (
    <form onSubmit={submit} className="dr-opts" noValidate style={{ gap: 14 }}>
      <div className="dr-opts" role="radiogroup" aria-label="Choose your side">
        {[
          ["a", debate.sideA],
          ["b", debate.sideB],
          ["listen", "Just listening"],
        ].map(([k, label]) => {
          const blocked = k !== "listen" && seatsFull && !(me?.joined && me.side !== "listen");
          return (
            <button
              type="button"
              key={k}
              role="radio"
              aria-checked={form.side === k}
              className={`dr-opt${form.side === k ? " on" : ""}`}
              disabled={blocked}
              onClick={() => {
                setForm((f) => ({ ...f, side: k }));
                setErr({ field: null, msg: "" });
              }}
            >
              <i />
              {label}
              <small>{k === "listen" ? `${counts.listen} listening` : `${counts[k]} joined`}</small>
            </button>
          );
        })}
        {debate.seatLimit > 0 ? (
          <small style={{ fontSize: 12, opacity: 0.75 }}>
            {seatsFull ? "All speaker seats are taken — you can join as a listener." : `${debate.seatsLeft} of ${debate.seatLimit} speaker seats left.`}
          </small>
        ) : null}
      </div>
      {form.side && form.side !== "listen" ? (
        <div className={`dr-f${err.field === "point" ? " err" : ""}`}>
          <label htmlFor="dr-point">Your opening point (optional)</label>
          <textarea
            id="dr-point"
            maxLength={1500}
            value={form.point}
            onChange={(e) => setForm((f) => ({ ...f, point: e.target.value }))}
            placeholder="In one or two lines, why do you stand here?"
          />
        </div>
      ) : null}
      <div className={`dr-f${err.field === "linkedinCommentUrl" ? " err" : ""}`}>
        <label htmlFor="dr-li">Your LinkedIn comment link (optional)</label>
        <input
          id="dr-li"
          type="url"
          value={form.linkedinCommentUrl}
          onChange={(e) => setForm((f) => ({ ...f, linkedinCommentUrl: e.target.value }))}
          placeholder="https://www.linkedin.com/…"
        />
        <small>Commented on the LinkedIn post? Paste the link so others can read it.</small>
      </div>
      <p className="dr-note">
        Your first name, photo, side and point will be shown on this page. The meeting link appears here before the start, and the host may send
        the invite to {me?.email || "your email"}.
      </p>
      {err.msg ? <p className="dr-err">{err.msg}</p> : null}
      <button type="submit" className="btn btn--dark" disabled={busy}>
        {busy ? "Saving…" : me?.joined ? "Save changes" : "Join this debate"}
      </button>
      {me?.joined ? (
        <button type="button" className="btn btn--outline" onClick={() => setEditing(false)} disabled={busy}>
          Cancel
        </button>
      ) : null}
    </form>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="dr-hero">
        <div className="container">
          <p className="dr-crumb">
            <Link href="/debates">Debates</Link> / {debate.title}
          </p>
          <div className="dr-badges">
            <span className={`dr-badge ${phase}`}>{PHASE_LABEL[phase]}</span>
            <span className="dr-badge">{PLATFORM_LABEL[debate.platform] || "Online"}</span>
            <span className="dr-badge">{counts.total} joined</span>
          </div>
          <h1>{debate.title}</h1>
          <div className="dr-meta">
            <span>
              <i /> {fmtDebateDate(debate.startAt)} (IST)
            </span>
            <span>
              <i /> {debate.durationMin} minutes
            </span>
          </div>
          <div className="dr-vs">
            <div className="dr-vs__side a">
              <small>Side A</small>
              <b>{debate.sideA}</b>
              <span>{counts.a} joined</span>
            </div>
            <div className="dr-vs__mid">vs</div>
            <div className="dr-vs__side b">
              <small>Side B</small>
              <b>{debate.sideB}</b>
              <span>{counts.b} joined</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dr-body">
        <div className="container dr-grid">
          <div className="dr-main">
            {debate.topic ? (
              <div className="dr-card">
                <h2>The question</h2>
                <p className="dr-topic">{debate.topic}</p>
              </div>
            ) : null}

            {phase === "completed" && (debate.recordingUrl || debate.summary) ? (
              <div className="dr-card">
                <h2>What happened</h2>
                {debate.summary ? <p className="dr-topic">{debate.summary}</p> : null}
                {debate.recordingUrl ? (
                  <p style={{ marginTop: 14 }}>
                    <a className="btn btn--dark" href={debate.recordingUrl} target="_blank" rel="noopener noreferrer">
                      Watch the recording ↗
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}

            {debate.linkedinEmbed || debate.linkedinUrl ? (
              <div className="dr-card">
                <h2>The LinkedIn post</h2>
                <div className="dr-li">
                  {debate.linkedinEmbed ? (
                    <iframe src={debate.linkedinEmbed} title="LinkedIn post" loading="lazy" allowFullScreen />
                  ) : null}
                  {debate.linkedinUrl ? (
                    <a className="dr-link" href={debate.linkedinUrl} target="_blank" rel="noopener noreferrer">
                      Read all comments on LinkedIn ↗
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            {debate.highlights?.length ? (
              <div className="dr-card">
                <h2>
                  From LinkedIn <small>{debate.highlights.length} comments</small>
                </h2>
                <div className="dr-hl">
                  {debate.highlights.map((h) => (
                    <article key={h.id} className={h.side}>
                      <header>
                        <span>{h.name || "LinkedIn member"}</span>
                        {h.side !== "neutral" ? <span className="dr-tag">{sideName[h.side]}</span> : null}
                      </header>
                      <p>{h.text}</p>
                      {h.url ? (
                        <a className="dr-link" style={{ fontSize: 12 }} href={h.url} target="_blank" rel="noopener noreferrer">
                          View on LinkedIn ↗
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {debate.screenshots?.length ? (
              <div className="dr-card">
                <h2>
                  Comment screenshots <small>{debate.screenshots.length}</small>
                </h2>
                <div className="dr-shots">
                  {debate.screenshots.map((s) => (
                    <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.url} alt={s.caption || "LinkedIn comment screenshot"} loading="lazy" />
                      {s.caption ? <span>{s.caption}</span> : null}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="dr-card">
              <h2>
                Debaters <small>{speakers} speaking</small>
              </h2>
              <div className="dr-teams">
                {[
                  ["a", debate.sideA, teamA],
                  ["b", debate.sideB, teamB],
                ].map(([k, label, team]) => (
                  <div className="dr-team" key={k}>
                    <h3>
                      <span>{label}</span>
                      <span>{team.length}</span>
                    </h3>
                    {team.length === 0 ? (
                      <p className="dr-none">No one yet — be the first.</p>
                    ) : (
                      team.map((p) => (
                        <div className="dr-person" key={p.id}>
                          <Avatar p={p} />
                          <div>
                            <b>{p.name}</b>
                            {p.point ? <p>{p.point}</p> : null}
                            {p.linkedinCommentUrl ? (
                              <a href={p.linkedinCommentUrl} target="_blank" rel="noopener noreferrer nofollow">
                                Their LinkedIn comment ↗
                              </a>
                            ) : null}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
              {listeners.length ? (
                <div className="dr-listeners">
                  <div className="dr-stack">
                    {listeners.slice(0, 8).map((p) => (
                      <Avatar key={p.id} p={p} />
                    ))}
                  </div>
                  {listeners.length} listening
                </div>
              ) : null}
            </div>
          </div>

          <aside className="dr-side">
            <div className="dr-join">
              {phase === "upcoming" ? (
                <div className="dr-clock">
                  <small>Starts in</small>
                  <b>{now === null ? "…" : countdown(start, now)}</b>
                </div>
              ) : phase === "live" ? (
                <div className="dr-clock" style={{ background: "#C62828" }}>
                  <small style={{ color: "#fff" }}>Live · ends in</small>
                  <b>{now === null ? "…" : countdown(end, now)}</b>
                </div>
              ) : null}

              <div className="dr-count">
                <div className="dr-bar" aria-hidden="true">
                  <i style={{ width: `${pa}%`, background: "#0A0A0A" }} />
                  <i style={{ width: `${100 - pa}%`, background: "#DFF69C" }} />
                </div>
                <div className="dr-count__row">
                  <span>
                    {debate.sideA} · {counts.a}
                  </span>
                  <span>
                    {counts.b} · {debate.sideB}
                  </span>
                </div>
              </div>

              {phase === "cancelled" ? (
                <>
                  <h2>This debate was cancelled</h2>
                  <Link href="/debates" className="btn btn--outline">
                    See other debates
                  </Link>
                </>
              ) : phase === "completed" ? (
                <>
                  <h2>This debate has finished</h2>
                  {debate.recordingUrl ? (
                    <a className="btn btn--dark" href={debate.recordingUrl} target="_blank" rel="noopener noreferrer">
                      Watch the recording ↗
                    </a>
                  ) : null}
                  <Link href="/debates" className="btn btn--outline">
                    See upcoming debates
                  </Link>
                </>
              ) : me === null ? (
                <p style={{ fontSize: 14 }}>Loading…</p>
              ) : !me.signedIn ? (
                <>
                  <h2>Join this debate</h2>
                  <p style={{ fontSize: 14, lineHeight: 1.6 }}>
                    Only members can join. Log in with Google or LinkedIn — it takes one click — and you’ll come straight back here.
                  </p>
                  <Link href={loginHref} className="btn btn--dark">
                    Log in to join
                  </Link>
                </>
              ) : me.joined && !editing ? (
                <>
                  <div className="dr-ok">
                    <b>✓ You’re in — {sideName[me.side]}</b>
                    <span>
                      {me.meetLink
                        ? "The meeting link is ready — use the button below when it’s time."
                        : me.calendarInvited
                          ? `Google Calendar invite sent to ${me.email}. Google will remind you before it starts.`
                          : `We’ll show the meeting link here 30 minutes before the start. The host may also send the invite to ${me.email}.`}
                    </span>
                  </div>
                  {notice ? <p style={{ fontSize: 13, fontWeight: 600 }}>{notice}</p> : null}
                  {me.meetLink ? (
                    <a className="dr-meet" href={me.meetLink} target="_blank" rel="noopener noreferrer">
                      {debate.platform === "meet" ? "Join Google Meet" : debate.platform === "zoom" ? "Join Zoom" : "Join the meeting"} ↗
                    </a>
                  ) : (
                    <p className="dr-note">
                      The meeting link appears here 30 minutes before the start ({fmtDebateDate(me.linkOpensAt, { short: true })}).
                      {me.calendarInvited ? " It’s also in your calendar invite." : ""}
                    </p>
                  )}
                  {err.msg ? <p className="dr-err">{err.msg}</p> : null}
                  <div className="dr-small">
                    <button type="button" onClick={() => setEditing(true)}>
                      Change side or point
                    </button>
                    <button type="button" className="danger" onClick={leave} disabled={busy}>
                      Leave debate
                    </button>
                  </div>
                </>
              ) : open ? (
                <>
                  <h2>{me.joined ? "Change your choice" : "Pick your side"}</h2>
                  {notice && !me.joined ? <p style={{ fontSize: 13, fontWeight: 600 }}>{notice}</p> : null}
                  {joinForm}
                </>
              ) : null}
            </div>

            <div className="dr-share">
              <b>Invite others</b>
              <div>
                <input readOnly value={shareUrl} aria-label="Debate link" onFocus={(e) => e.target.select()} />
                <button type="button" className="btn btn--outline" style={{ padding: "10px 16px" }} onClick={copy}>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
