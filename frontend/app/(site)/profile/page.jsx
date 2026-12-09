"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe, logout, savePassword, PROVIDER_LABEL } from "@/app/lib/user";
import { fetchMyDebates, fmtDebateDate, PHASE_LABEL } from "@/app/lib/debates";

const css = `
.pf{background:var(--paper);padding:90px 0 120px;min-height:70vh}
.pf__card{display:grid;grid-template-columns:340px 1fr;background:var(--white);border:1px solid var(--line);border-radius:32px;overflow:hidden}
.pf__side{position:relative;overflow:hidden;background:#0A0A0A;color:#FFFFFF;padding:48px 36px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.pf__side i{position:absolute;border-radius:50%;border:1.5px solid #DFF69C;left:50%;top:118px;transform:translate(-50%,-50%);pointer-events:none}
.pf__side i:nth-of-type(1){width:240px;height:240px;opacity:.15}
.pf__side i:nth-of-type(2){width:180px;height:180px;opacity:.3}
.pf__photo{position:relative;width:132px;height:132px;border-radius:50%;object-fit:cover;border:4px solid #DFF69C;background:#262626;display:grid;place-items:center;font-family:var(--serif);font-size:52px;font-weight:700;color:#DFF69C;margin-top:10px}
.pf__side h1{position:relative;font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:30px;line-height:1.2;margin-top:8px}
.pf__side p{position:relative;font-size:14px;opacity:.75;word-break:break-all}
.pf__badge{position:relative;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.1);font-size:12px;font-weight:600;letter-spacing:.5px}
.pf__badge::before{content:"";width:8px;height:8px;border-radius:50%;background:#4CAF50}
.pf__main{padding:48px 56px;display:flex;flex-direction:column;gap:28px}
.pf__main h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:32px}
.pf__grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pf__item{padding:18px 20px;border-radius:18px;background:var(--cream);display:flex;flex-direction:column;gap:6px;min-width:0}
.pf__item span{font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;opacity:.7}
.pf__item b{font-size:16px;font-weight:600;overflow-wrap:anywhere}
.pf__actions{display:flex;gap:12px;flex-wrap:wrap}
.pf__note{font-size:13px;line-height:1.6;opacity:.8}
.pw{border:1px solid var(--line);border-radius:22px;padding:26px 28px;display:flex;flex-direction:column;gap:14px}
.pw.is-new{border:2px solid #DFF69C;background:#F8FCEB}
.pw__head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.pw__head h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:22px}
.pw__head p{font-size:14px;line-height:1.55;opacity:.85;margin-top:4px;max-width:520px}
.pw__status{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}
.pw__status.on{background:#E3F1E4;color:#1E5E22}
.pw__status.off{background:#FFF1CC;color:#7A5200}
.pw__form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pw__form .full{grid-column:1/-1}
.pw__field{display:flex;flex-direction:column;gap:6px}
.pw__field label{font-size:13px;font-weight:600}
.pw__field input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--white);font-size:15px;outline:none}
.pw__field input:focus{border-color:#0A0A0A;box-shadow:0 0 0 3px rgba(223,246,156,.35)}
.pw__field.err input{border-color:#B3261E}
.pw__field small{font-size:12px;opacity:.75}
.pw__field.err small{color:#B3261E;opacity:1}
.pw__row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.pw__ok{font-size:14px;font-weight:600;color:#1E5E22}
.pw__bad{font-size:14px;color:#B3261E}
.pf__deb{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-top:1px solid var(--line)}
.pf__deb b{display:block;font-size:15px;font-weight:600}
.pf__deb small{font-size:13px;opacity:.75}
.pf__deb em{font-style:normal;font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px;background:var(--cream);white-space:nowrap}
.pf__deb em.live{background:#C62828;color:#fff}
.pf__deb em.upcoming{background:#0A0A0A;color:#DFF69C}
.pf__loading{display:flex;justify-content:center;padding:120px 0}
.pf__spin{width:36px;height:36px;border-radius:50%;border:3px solid var(--line);border-top-color:#0A0A0A;animation:pfspin .8s linear infinite}
@keyframes pfspin{to{transform:rotate(360deg)}}

@media (max-width: 900px){
  .pf{padding:40px 0 64px}
  .pf__card{grid-template-columns:1fr;border-radius:24px}
  .pf__side{padding:36px 24px}
  .pf__main{padding:28px 22px}
  .pf__main h2{font-size:26px}
  .pf__grid{grid-template-columns:1fr}
  .pf__actions .btn{flex:1}
  .pw{padding:20px 18px}
  .pw__form{grid-template-columns:1fr}
  .pw__row .btn{flex:1 1 40%;padding-left:12px;padding-right:12px}
  .pw__row .pw__bad{flex-basis:100%}
}
`;

/* Set a password (first time) or change it */
function PasswordCard({ user, onSaved }) {
  const has = user.hasPassword;
  const needCurrent = has && !user.canSetPasswordDirectly;
  const [open, setOpen] = useState(!has);
  const [f, setF] = useState({ current: "", password: "", confirm: "" });
  const [err, setErr] = useState({ field: null, msg: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  const up = (k) => (e) => {
    setF((v) => ({ ...v, [k]: e.target.value }));
    setErr({ field: null, msg: "" });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (needCurrent && !f.current) return setErr({ field: "currentPassword", msg: "Enter your current password." });
    if (f.password.length < 8) return setErr({ field: "password", msg: "Use at least 8 characters." });
    if (f.password !== f.confirm) return setErr({ field: "confirm", msg: "The two passwords don't match." });
    setBusy(true);
    try {
      const data = await savePassword(f.password, needCurrent ? f.current : undefined);
      setDone(data.first ? "Password set! Next time you can log in with your email and this password." : "Password changed.");
      setF({ current: "", password: "", confirm: "" });
      setOpen(false);
      onSaved(data.user);
    } catch (ex) {
      setErr({ field: ex.field || null, msg: ex.message });
    } finally {
      setBusy(false);
    }
  };

  const cls = (k) => `pw__field${err.field === k ? " err" : ""}`;

  return (
    <div className={`pw${has ? "" : " is-new"}`}>
      <div className="pw__head">
        <div>
          <h3>{has ? "Email & password login" : "Set a password"}</h3>
          <p>
            {has
              ? `You can log in with ${user.email} and your password, or with ${[user.linked?.google && "Google", user.linked?.linkedin && "LinkedIn"].filter(Boolean).join(" or ") || "Google"}.`
              : `Choose a password so next time you can log in with ${user.email} and this password — no Google or LinkedIn needed.`}
          </p>
        </div>
        <span className={`pw__status ${has ? "on" : "off"}`}>{has ? "✓ Password set" : "No password yet"}</span>
      </div>

      {done ? <p className="pw__ok">{done}</p> : null}

      {open ? (
        <form className="pw__form" onSubmit={submit} noValidate>
          {needCurrent ? (
            <div className={`${cls("currentPassword")} full`}>
              <label htmlFor="pw-current">Current password</label>
              <input id="pw-current" type="password" autoComplete="current-password" value={f.current} onChange={up("current")} />
              <small>Forgot it? Log out, log in with Google or LinkedIn, then come back here — you won’t need the old one.</small>
            </div>
          ) : null}
          <div className={cls("password")}>
            <label htmlFor="pw-new">{has ? "New password" : "Password"}</label>
            <input id="pw-new" type="password" autoComplete="new-password" value={f.password} onChange={up("password")} />
            <small>At least 8 characters, with a letter and a number.</small>
          </div>
          <div className={cls("confirm")}>
            <label htmlFor="pw-confirm">Confirm password</label>
            <input id="pw-confirm" type="password" autoComplete="new-password" value={f.confirm} onChange={up("confirm")} />
            <small>Type it again.</small>
          </div>
          <div className="pw__row full">
            <button type="submit" className="btn btn--dark" disabled={busy}>
              {busy ? "Saving…" : has ? "Change password" : "Set password"}
            </button>
            {has ? (
              <button type="button" className="btn btn--outline" onClick={() => setOpen(false)}>
                Cancel
              </button>
            ) : null}
            {err.msg ? <span className="pw__bad">{err.msg}</span> : null}
          </div>
        </form>
      ) : (
        <div className="pw__row">
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => {
              setOpen(true);
              setDone("");
            }}
          >
            {has ? "Change password" : "Set password"}
          </button>
        </div>
      )}
    </div>
  );
}

/* Debates this member joined */
function MyDebates() {
  const [list, setList] = useState(null);
  useEffect(() => {
    fetchMyDebates()
      .then((d) => setList(d.debates || []))
      .catch(() => setList([]));
  }, []);
  const sideName = (d) => (d.mySide === "a" ? d.sideA : d.mySide === "b" ? d.sideB : "Listening");
  return (
    <div className="pw">
      <div className="pw__head">
        <div>
          <h3>My debates</h3>
          <p>Debates you joined. The meeting link shows on each debate page 30 minutes before the start, and in the calendar invite if you got one.</p>
        </div>
        <Link href="/debates" className="btn btn--outline" style={{ padding: "10px 18px" }}>
          All debates
        </Link>
      </div>
      {list === null ? (
        <p style={{ fontSize: 14 }}>Loading…</p>
      ) : list.length === 0 ? (
        <p style={{ fontSize: 14 }}>You haven’t joined a debate yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {list.map((d) => (
            <Link key={d.id} href={`/debates/${d.slug}`} className="pf__deb">
              <span>
                <b>{d.title}</b>
                <small>
                  {fmtDebateDate(d.startAt, { short: true })} IST · your side: {sideName(d)}
                </small>
              </span>
              <em className={d.phase}>{PHASE_LABEL[d.phase] || d.phase}</em>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const fmt = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    fetchMe().then((u) => {
      if (!u) {
        router.replace("/login?next=/profile");
        return;
      }
      setUser(u);
    });
  }, [router]);

  const onLogout = async () => {
    setLeaving(true);
    await logout();
    router.replace("/");
    router.refresh();
  };

  if (!user) {
    return (
      <section className="pf">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pf__loading" aria-label="Loading your profile">
          <span className="pf__spin" />
        </div>
      </section>
    );
  }

  const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();

  return (
    <section className="pf">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="container">
        <div className="pf__card">
          <aside className="pf__side">
            <i />
            <i />
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="pf__photo" src={user.picture} alt={user.name || "Profile photo"} referrerPolicy="no-referrer" />
            ) : (
              <span className="pf__photo">{initial}</span>
            )}
            <h1>{user.name || "Member"}</h1>
            <p>{user.email}</p>
            <span className="pf__badge">{user.signedInWith === "password" ? "Logged in with email & password" : `Signed in with ${PROVIDER_LABEL[user.signedInWith] || "Google"}`}</span>
          </aside>

          <div className="pf__main">
            <div>
              <span className="eyebrow">My profile</span>
              <h2>Welcome{user.firstName ? `, ${user.firstName}` : ""}.</h2>
            </div>

            <div className="pf__grid">
              <div className="pf__item">
                <span>Full name</span>
                <b>{user.name || "—"}</b>
              </div>
              <div className="pf__item">
                <span>Email</span>
                <b>{user.email}</b>
              </div>
              <div className="pf__item">
                <span>First name</span>
                <b>{user.firstName || "—"}</b>
              </div>
              <div className="pf__item">
                <span>Last name</span>
                <b>{user.lastName || "—"}</b>
              </div>
              <div className="pf__item">
                <span>Connected accounts</span>
                <b>{[user.linked?.google && "Google", user.linked?.linkedin && "LinkedIn"].filter(Boolean).join(" + ") || "—"}</b>
              </div>
              <div className="pf__item">
                <span>Email &amp; password login</span>
                <b>{user.hasPassword ? "On" : "Not set yet"}</b>
              </div>
              <div className="pf__item">
                <span>Member since</span>
                <b>{fmt(user.createdAt)}</b>
              </div>
              <div className="pf__item">
                <span>Last login</span>
                <b>{fmt(user.lastLoginAt)}</b>
              </div>
            </div>

            <PasswordCard user={user} onSaved={() => fetchMe().then((u) => u && setUser(u))} />

            <MyDebates />

            <p className="pf__note">
              Your name, email and photo come from the account you signed in with (Google or LinkedIn) and update every time you log in that
              way. To change them, update that account.
            </p>

            <div className="pf__actions">
              <Link href="/groups" className="btn btn--dark">
                Explore the community
              </Link>
              <button type="button" className="btn btn--outline" onClick={onLogout} disabled={leaving}>
                {leaving ? "Logging out…" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
