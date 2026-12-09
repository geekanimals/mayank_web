"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "../_lib/api";
import { Spinner, useToast } from "../_components/ui";

const css = `
.st-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;align-items:start}
.st-card{display:flex;flex-direction:column;gap:14px}
.st-card h2{font-family:var(--serif);font-size:22px}
.st-card p,.st-card li{font-size:14px;color:var(--muted);line-height:1.6}
.st-card code{background:var(--cream);padding:2px 6px;border-radius:6px;font-size:13px;color:var(--ink)}
.st-card ul{padding-left:18px;display:flex;flex-direction:column;gap:4px}
.st-cal{grid-column:1/-1}
.st-cal ol{padding-left:18px;display:flex;flex-direction:column;gap:4px}
.st-cal ol li{font-size:14px;color:var(--muted);line-height:1.6}
.st-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.st-msg{font-size:14px;padding:10px 14px;border-radius:12px;background:#E6F2E6;color:var(--green)}
.st-msg--bad{background:#fbeceb;color:var(--red)}
@media (max-width: 900px){.st-grid{grid-template-columns:1fr}}
`;

const CAL_MSG = {
  connected: { ok: true, text: "Google Calendar connected. Debates set to “Create the Google Meet link automatically” now get their Meet link and invites." },
  wrong_account: { ok: false, text: "That Google account isn't the one in CALENDAR_ACCOUNT_EMAIL. Please choose the right account." },
  cancelled: { ok: false, text: "Connecting was cancelled." },
  expired: { ok: false, text: "That took too long — please try again." },
  not_configured: { ok: false, text: "Google Calendar isn't set up in backend/.env yet." },
  no_calendar_permission: { ok: false, text: "Please tick the Google Calendar permission on Google's screen, then try again." },
  failed: { ok: false, text: "Couldn't connect Google Calendar. Please try again." },
};

const fmt = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default function Settings() {
  const toast = useToast();
  const [mail, setMail] = useState(null);
  const [sending, setSending] = useState(false);
  const [cal, setCal] = useState(null);
  const [calMsg, setCalMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadCal = useCallback(() => {
    api
      .get("/calendar")
      .then(setCal)
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  useEffect(() => {
    loadCal();
    // Coming back from Google: ?calendar=connected / wrong_account / …
    const q = new URLSearchParams(window.location.search).get("calendar");
    if (q) {
      setCalMsg(CAL_MSG[q] || CAL_MSG.failed);
      window.history.replaceState(null, "", "/admin/settings");
    }
  }, [loadCal]);

  const disconnect = async () => {
    if (!window.confirm("Disconnect Google Calendar? New debates won't get a Meet link automatically until you connect it again.")) return;
    setBusy(true);
    try {
      await api.post("/calendar/disconnect");
      setCalMsg(null);
      loadCal();
      toast("Google Calendar disconnected");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    api
      .get("/dashboard")
      .then((d) => setMail(d.mail))
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  const test = async () => {
    setSending(true);
    try {
      const d = await api.post("/test-email");
      toast(`Test email sent to ${d.to.join(", ")}`);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">Settings</h1>
          <p className="a-sub">Email, login and Google Calendar are configured in backend/.env.</p>
        </div>
      </div>
      {!mail ? (
        <Spinner />
      ) : (
        <div className="st-grid">
          <div className="a-card st-card">
            <h2>Email (SMTP)</h2>
            {mail.configured ? (
              <>
                <span className="a-badge a-badge--green" style={{ alignSelf: "flex-start" }}>
                  Set up
                </span>
                <ul>
                  <li>
                    Server: <code>{mail.host}</code>
                  </li>
                  <li>
                    From: <code>{mail.from}</code>
                  </li>
                  <li>
                    New messages go to: <code>{mail.to.join(", ")}</code>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <span className="a-badge a-badge--red" style={{ alignSelf: "flex-start" }}>
                  Not set up
                </span>
                <p>
                  Fill <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_SECURE</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code>, <code>MAIL_FROM</code> and <code>CONTACT_TO</code> in
                  backend/.env, then restart the backend.
                </p>
              </>
            )}
            <button type="button" className="a-btn" style={{ alignSelf: "flex-start" }} onClick={test} disabled={sending || !mail.configured}>
              {sending ? "Sending…" : "Send test email"}
            </button>
          </div>

          <div className="a-card st-card">
            <h2>Admin login</h2>
            <p>
              The admin email and password come only from backend/.env (<code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>). To change them, edit .env and restart the backend — everyone is logged out
              automatically.
            </p>
          </div>

          <div className="a-card st-card st-cal">
            <h2>Google Calendar &amp; Meet (debates)</h2>
            <p>Connect the Gmail that hosts the debates. Google then makes the Meet link for each debate and sends the calendar invite and reminders to everyone who joins.</p>
            {calMsg ? <div className={`st-msg${calMsg.ok ? "" : " st-msg--bad"}`}>{calMsg.text}</div> : null}
            {!cal ? (
              <Spinner />
            ) : !cal.configured ? (
              <>
                <span className="a-badge a-badge--red" style={{ alignSelf: "flex-start" }}>
                  Not set up
                </span>
                <p>Missing in backend/.env: {cal.missing.map((m, i) => (
                  <span key={m}>
                    {i ? ", " : ""}
                    <code>{m}</code>
                  </span>
                ))}. After filling them, restart the backend and the Connect button appears here.</p>
                <ol>
                  <li>In the hosting Gmail&apos;s Google Cloud: create a project and enable <b>Google Calendar API</b>.</li>
                  <li>Create an OAuth client (Web application). Add <code>{"<your-domain>"}/backend/admin/calendar/callback</code> to its Authorized redirect URIs for every website domain.</li>
                  <li>Publish the app (Audience → In production) so the connection doesn&apos;t expire after 7 days.</li>
                </ol>
              </>
            ) : cal.connected ? (
              <>
                <span className="a-badge a-badge--green" style={{ alignSelf: "flex-start" }}>
                  Connected
                </span>
                <ul>
                  <li>
                    Account: <code>{cal.email}</code>
                  </li>
                  {cal.connectedAt ? <li>Connected on {fmt(cal.connectedAt)}</li> : null}
                </ul>
                <div className="st-row">
                  <a className="a-btn a-btn--ghost" href="/backend/admin/calendar/connect">
                    Reconnect
                  </a>
                  <button type="button" className="a-btn a-btn--danger" onClick={disconnect} disabled={busy}>
                    {busy ? "Disconnecting…" : "Disconnect"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="a-badge a-badge--gold" style={{ alignSelf: "flex-start" }}>
                  {cal.wrongAccount ? "Wrong account connected" : "Not connected"}
                </span>
                <p>
                  {cal.wrongAccount ? (
                    <>
                      <code>{cal.email}</code> is connected, but backend/.env asks for <code>{cal.requiredEmail}</code>. Connect the right account.
                    </>
                  ) : (
                    <>
                      Only <code>{cal.requiredEmail}</code> can be connected. Google will ask you to allow access to its calendar.
                    </>
                  )}
                </p>
                <a className="a-btn a-btn--gold" style={{ alignSelf: "flex-start" }} href="/backend/admin/calendar/connect">
                  Connect Google Calendar
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
