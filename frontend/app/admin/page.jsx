"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, fmtDate } from "./_lib/api";
import { Spinner, StatusBadge } from "./_components/ui";

const css = `
.db-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px}
.db-stat{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:22px;display:flex;flex-direction:column;gap:6px;transition:border-color .2s}
a.db-stat:hover{border-color:var(--ink)}
.db-stat b{font-family:var(--serif);font-size:36px;line-height:1}
.db-stat span{font-size:13px;color:var(--muted);font-weight:500}
.db-stat small{font-size:12px;color:var(--muted)}
.db-cols{display:grid;grid-template-columns:1.6fr 1fr;gap:16px}
.db-cols h2{font-family:var(--serif);font-size:20px;margin-bottom:12px}
.db-msg{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--sand)}
.db-msg:last-child{border-bottom:0}
.db-msg p{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px}
.db-mail{display:flex;flex-direction:column;gap:10px;font-size:14px}
@media (max-width: 1100px){.db-grid{grid-template-columns:repeat(2,1fr)}.db-cols{grid-template-columns:1fr}}
`;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="a-err">{error}</div>;
  if (!data) return <Spinner />;
  const c = data.counts;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">Dashboard</h1>
          <p className="a-sub">Everything on mayankagarwal.org at a glance.</p>
        </div>
        <Link href="/admin/posts/new" className="a-btn">
          + Write new post
        </Link>
      </div>

      <div className="db-grid">
        <Link href="/admin/posts" className="db-stat">
          <b>{c.posts}</b>
          <span>Blog posts</span>
          <small>
            {c.published} published · {c.drafts} draft
          </small>
        </Link>
        <Link href="/admin/messages" className="db-stat">
          <b>{c.messages}</b>
          <span>Contact messages</span>
          <small>{c.unread} new</small>
        </Link>
        <Link href="/admin/debates" className="db-stat">
          <b>{c.debatesUpcoming ?? 0}</b>
          <span>Upcoming debates</span>
          <small>Published, not started yet</small>
        </Link>
        <Link href="/admin/users" className="db-stat">
          <b>{c.users ?? 0}</b>
          <span>Users</span>
          <small>Signed in with Google</small>
        </Link>
        <Link href="/admin/subscribers" className="db-stat">
          <b>{c.subscribers}</b>
          <span>Subscribers</span>
          <small>Newsletter sign-ups</small>
        </Link>
        <Link href="/admin/media" className="db-stat">
          <b>{c.media}</b>
          <span>Images</span>
          <small>Uploaded so far</small>
        </Link>
      </div>

      <div className="db-cols">
        <div className="a-card">
          <h2>Latest messages</h2>
          {data.latest.length === 0 ? (
            <p className="a-empty">No messages yet.</p>
          ) : (
            data.latest.map((m) => (
              <Link href="/admin/messages" className="db-msg" key={m._id}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 14 }}>{`${m.firstName} ${m.lastName}`.trim() || m.email}</strong>
                  <p>{m.message}</p>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <StatusBadge status={m.status} />
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{fmtDate(m.createdAt)}</div>
                </div>
              </Link>
            ))
          )}
        </div>
        <div className="a-card">
          <h2>Email (SMTP)</h2>
          <div className="db-mail">
            {data.mail.configured ? (
              <>
                <span className="a-badge a-badge--green" style={{ alignSelf: "flex-start" }}>
                  Set up
                </span>
                <span>New messages are emailed to {data.mail.to.join(", ")}. Use “Send test email” in Settings to confirm it works.</span>
              </>
            ) : (
              <>
                <span className="a-badge a-badge--red" style={{ alignSelf: "flex-start" }}>
                  Not set up
                </span>
                <span style={{ color: "var(--muted)" }}>Messages are saved here, but no email is sent until your real SMTP details are filled in backend/.env (the example values don&apos;t count).</span>
              </>
            )}
            <Link href="/admin/settings" className="a-btn a-btn--ghost a-btn--sm" style={{ alignSelf: "flex-start" }}>
              Email settings
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
