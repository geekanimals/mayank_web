"use client";

import { useEffect, useMemo, useState } from "react";
import { api, csvUrl, fmtDate } from "../_lib/api";
import { Spinner, useToast } from "../_components/ui";

const css = `
.u-tools{display:flex;gap:12px;align-items:center;margin-bottom:16px;flex-wrap:wrap}
.u-search{flex:1;min-width:220px;max-width:380px;padding:12px 16px;border-radius:999px;border:1px solid var(--line);background:var(--white);font-size:14px;outline:none}
.u-search:focus{border-color:var(--ink)}
.u-count{font-size:13px;color:var(--muted)}
.u-person{display:flex;align-items:center;gap:12px;min-width:220px}
.u-avatar{width:40px;height:40px;border-radius:50%;object-fit:cover;background:var(--sand);flex-shrink:0;display:grid;place-items:center;font-weight:700;color:var(--maroon)}
.u-person b{display:block;font-weight:600}
.u-person small{color:var(--muted);font-size:12px}
.u-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--cream);font-size:12px;font-weight:600}
`;

const initials = (u) => (u.name || u.email || "?").trim().charAt(0).toUpperCase();

export default function Users() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .get("/users")
      .then((d) => setItems(d.users))
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  const shown = useMemo(() => {
    if (!items) return null;
    const s = q.trim().toLowerCase();
    return s ? items.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(s)) : items;
  }, [items, q]);

  const remove = async (u) => {
    if (!window.confirm(`Remove ${u.name || u.email}? They will be signed out. If they sign in with Google again, a new account is created.`)) return;
    try {
      await api.del(`/users/${u.id}`);
      setItems((l) => l.filter((x) => x.id !== u.id));
      toast("User removed");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">Users</h1>
          <p className="a-sub">Everyone who created an account on the website. The first sign-in is always with Google or LinkedIn; “Password” shows who can also log in with email + password.</p>
        </div>
        <a href={csvUrl("/users/export.csv")} className="a-btn a-btn--ghost">
          Export CSV
        </a>
      </div>

      <div className="u-tools">
        <input className="u-search" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
        {items ? <span className="u-count">{shown.length} of {items.length} users</span> : null}
      </div>

      <div className="a-card" style={{ padding: 8, overflowX: "auto" }}>
        {shown === null ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="a-empty">No one has signed in yet. Users appear here after they use “Continue with Google” on the website.</p>
        ) : shown.length === 0 ? (
          <p className="a-empty">No users match “{q}”.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Connected</th>
                <th>Password</th>
                <th>Joined</th>
                <th>Last login</th>
                <th>Logins</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="u-person">
                      {u.picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="u-avatar" src={u.picture} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="u-avatar">{initials(u)}</span>
                      )}
                      <div>
                        <b>{u.name || "—"}</b>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {u.linked?.google ? <span className="u-badge">Google</span> : null}
                      {u.linked?.linkedin ? <span className="u-badge" style={{ background: "#E8F1FB", color: "#0A4F96" }}>LinkedIn</span> : null}
                    </div>
                  </td>
                  <td>
                    {u.hasPassword ? (
                      <span className="u-badge" style={{ background: "#E3F1E4", color: "#1E5E22" }}>Set</span>
                    ) : (
                      <span className="u-badge" style={{ color: "var(--muted)" }}>Not set</span>
                    )}
                  </td>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(u.createdAt)}</td>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(u.lastLoginAt)}</td>
                  <td>{u.loginCount}</td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(u)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
