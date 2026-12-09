"use client";

import { useCallback, useEffect, useState } from "react";
import { api, csvUrl, fmtDate } from "../_lib/api";
import { Spinner, StatusBadge, useToast } from "../_components/ui";

const css = `
.ms-grid{display:grid;grid-template-columns:380px 1fr;gap:16px;align-items:start}
.ms-list{display:flex;flex-direction:column;max-height:calc(100vh - 230px);overflow:auto}
.ms-item{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-bottom:1px solid var(--sand);cursor:pointer;background:none;border-left:3px solid transparent;text-align:left;border-top:0;border-right:0}
.ms-item:hover{background:var(--cream)}
.ms-item.is-active{background:var(--cream);border-left-color:var(--gold)}
.ms-item.is-new strong{font-weight:700}
.ms-item p{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-top{display:flex;justify-content:space-between;gap:8px;align-items:center}
.ms-top small{font-size:11px;color:var(--muted);white-space:nowrap}
.ms-detail{display:flex;flex-direction:column;gap:18px;position:sticky;top:20px}
.ms-detail h2{font-family:var(--serif);font-size:26px;line-height:1.2}
.ms-meta{display:grid;grid-template-columns:110px 1fr;gap:8px 12px;font-size:14px}
.ms-meta span{color:var(--muted)}
.ms-body{white-space:pre-wrap;font-size:15px;line-height:1.7;background:var(--cream);border-radius:14px;padding:18px}
@media (max-width: 1000px){.ms-grid{grid-template-columns:1fr}.ms-list{max-height:none}.ms-detail{position:static}}
`;

export default function Messages() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState(null);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api
      .get(`/contacts?${p}`)
      .then((d) => setItems(d.contacts))
      .catch((e) => toast(e.message, "error"));
  }, [status, q, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const active = items?.find((m) => m._id === activeId) || null;

  const setMsgStatus = async (m, s) => {
    try {
      const d = await api.patch(`/contacts/${m._id}`, { status: s });
      setItems((l) => l.map((x) => (x._id === m._id ? d.contact : x)));
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const open = (m) => {
    setActiveId(m._id);
    if (m.status === "new") setMsgStatus(m, "read");
  };

  const remove = async (m) => {
    if (!window.confirm("Delete this message? This cannot be undone.")) return;
    try {
      await api.del(`/contacts/${m._id}`);
      setItems((l) => l.filter((x) => x._id !== m._id));
      setActiveId(null);
      toast("Message deleted");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const name = (m) => `${m.firstName || ""} ${m.lastName || ""}`.trim() || m.email;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">Contact messages</h1>
          <p className="a-sub">Everything sent from the Contact page form.</p>
        </div>
        <a href={csvUrl("/contacts/export.csv")} className="a-btn a-btn--ghost">
          Export CSV
        </a>
      </div>

      <div className="a-row" style={{ marginBottom: 16, justifyContent: "space-between" }}>
        <div className="a-tabs">
          {[
            ["", "All"],
            ["new", "New"],
            ["read", "Read"],
            ["replied", "Replied"],
          ].map(([v, l]) => (
            <button type="button" key={l} className={`a-tab${status === v ? " is-active" : ""}`} onClick={() => setStatus(v)}>
              {l}
            </button>
          ))}
        </div>
        <input className="a-input" style={{ maxWidth: 280 }} placeholder="Search name, email, text…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="a-card">
          <p className="a-empty">No messages yet.</p>
        </div>
      ) : (
        <div className="ms-grid">
          <div className="a-card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="ms-list">
              {items.map((m) => (
                <button type="button" key={m._id} className={`ms-item${m._id === activeId ? " is-active" : ""}${m.status === "new" ? " is-new" : ""}`} onClick={() => open(m)}>
                  <div className="ms-top">
                    <strong style={{ fontSize: 14 }}>{name(m)}</strong>
                    <small>{fmtDate(m.createdAt)}</small>
                  </div>
                  <p>{m.message}</p>
                  <div>
                    <StatusBadge status={m.status} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="a-card">
            {!active ? (
              <p className="a-empty">Select a message to read it.</p>
            ) : (
              <div className="ms-detail">
                <div>
                  <StatusBadge status={active.status} />
                  <h2 style={{ marginTop: 10 }}>{name(active)}</h2>
                </div>
                <div className="ms-meta">
                  <span>Email</span>
                  <a href={`mailto:${active.email}`} style={{ fontWeight: 600 }}>
                    {active.email}
                  </a>
                  {active.phone ? (
                    <>
                      <span>Phone</span>
                      <a href={`tel:${active.phone}`}>{active.phone}</a>
                    </>
                  ) : null}
                  {active.reason ? (
                    <>
                      <span>Reason</span>
                      <b>{active.reason}</b>
                    </>
                  ) : null}
                  <span>Received</span>
                  <span style={{ color: "var(--ink)" }}>{fmtDate(active.createdAt)}</span>
                  <span>Email sent</span>
                  <span style={{ color: active.emailSent ? "var(--green)" : "var(--muted)" }}>{active.emailSent ? "Yes" : `No${active.emailError ? ` — ${active.emailError}` : ""}`}</span>
                </div>
                <div className="ms-body">{active.message}</div>
                <div className="a-row">
                  <a
                    className="a-btn"
                    href={`mailto:${active.email}?subject=${encodeURIComponent("Re: your message on mayankagarwal.org")}`}
                    onClick={() => setMsgStatus(active, "replied")}
                  >
                    Reply by email
                  </a>
                  {active.status !== "replied" ? (
                    <button type="button" className="a-btn a-btn--ghost" onClick={() => setMsgStatus(active, "replied")}>
                      Mark as replied
                    </button>
                  ) : null}
                  {active.status !== "new" ? (
                    <button type="button" className="a-btn a-btn--ghost" onClick={() => setMsgStatus(active, "new")}>
                      Mark as new
                    </button>
                  ) : null}
                  <button type="button" className="a-btn a-btn--danger" onClick={() => remove(active)}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
