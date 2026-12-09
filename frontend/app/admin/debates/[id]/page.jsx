"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import { api, csvUrl, fmtDate } from "../../_lib/api";
import { useToast } from "../../_components/ui";
import DebateEditor from "../../_components/DebateEditor";

const css = `
.dp{margin-top:28px;max-width:1100px}
.dp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.dp-head h2{font-family:var(--serif);font-size:26px}
.dp-stats{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.dp-stats span{padding:8px 14px;border-radius:999px;background:var(--white);border:1px solid var(--line);font-size:13px;font-weight:600}
.dp-person{display:flex;align-items:center;gap:10px;min-width:200px}
.dp-av{width:36px;height:36px;border-radius:50%;object-fit:cover;background:var(--sand);display:grid;place-items:center;font-weight:700;color:var(--maroon);flex-shrink:0}
.dp-person b{display:block;font-weight:600}
.dp-person small{color:var(--muted);font-size:12px}
.dp-side{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}
.dp-side.a{background:#321010;color:#fff}
.dp-side.b{background:#FFCA4D;color:#321010}
.dp-side.listen{background:var(--cream)}
.dp-point{max-width:340px;font-size:13px;line-height:1.5}
`;

export default function EditDebate() {
  const { id } = useParams();
  const toast = useToast();
  const [info, setInfo] = useState(null);

  const onLoaded = useCallback((d) => setInfo(d), []);

  const reload = async () => {
    try {
      setInfo(await api.get(`/debates/${id}`));
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const [copied, setCopied] = useState("");
  const copyEmails = async (which) => {
    const list = (info?.participants || []).filter((p) => p.user?.email && (which === "all" || p.side !== "listen")).map((p) => p.user.email);
    if (!list.length) return toast("No emails to copy", "error");
    try {
      await navigator.clipboard.writeText(list.join(", "));
      setCopied(which);
      setTimeout(() => setCopied(""), 2500);
      toast(`${list.length} email${list.length > 1 ? "s" : ""} copied — paste them as guests in the Google Calendar invite`);
    } catch {
      window.prompt("Copy these emails:", list.join(", "));
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Remove ${p.user?.name || "this person"} from the debate?`)) return;
    try {
      await api.del(`/debates/${id}/participants/${p.id}`);
      toast("Removed");
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const toggleAttended = async (p) => {
    try {
      await api.patch(`/debates/${id}/participants/${p.id}`, { attended: !p.attended });
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const d = info?.debate;
  const parts = info?.participants || [];
  const sideName = { a: d?.sideA || "Side A", b: d?.sideB || "Side B", listen: "Listening" };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">{d?.title || "Debate"}</h1>
          <p className="a-sub">Edit the debate, then see who joined below.</p>
        </div>
        <Link href="/admin/debates" className="a-btn a-btn--ghost">
          ← All debates
        </Link>
      </div>

      <DebateEditor id={id} onLoaded={onLoaded} />

      {d ? (
        <section className="dp">
          <div className="dp-head">
            <h2>Who joined</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="a-btn a-btn--gold a-btn--sm" onClick={() => copyEmails("all")}>
                {copied === "all" ? "✓ Copied" : "Copy all emails"}
              </button>
              <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => copyEmails("speakers")}>
                {copied === "speakers" ? "✓ Copied" : "Copy speakers’ emails"}
              </button>
              <a href={csvUrl(`/debates/${id}/participants.csv`)} className="a-btn a-btn--ghost a-btn--sm">
                Export CSV
              </a>
            </div>
          </div>
          <div className="dp-stats">
            <span>{d.counts.total} joined</span>
            <span>
              {d.sideA}: {d.counts.a}
            </span>
            <span>
              {d.sideB}: {d.counts.b}
            </span>
            <span>Listening: {d.counts.listen}</span>
            {d.seatLimit ? <span>Speaker seats: {d.seatLimit}</span> : null}
          </div>
          <div className="a-card" style={{ padding: 8, overflowX: "auto" }}>
            {parts.length === 0 ? (
              <p className="a-empty">No one has joined yet. Share {`/debates/${d.slug}`} in your LinkedIn post.</p>
            ) : (
              <table className="a-table">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Side</th>
                    <th>Opening point</th>
                    <th>Joined</th>
                    <th>Attended</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {parts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="dp-person">
                          {p.user?.picture ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className="dp-av" src={p.user.picture} alt="" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="dp-av">{(p.user?.name || "?").charAt(0).toUpperCase()}</span>
                          )}
                          <div>
                            <b>{p.user?.name || "Deleted user"}</b>
                            <small>{p.user?.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`dp-side ${p.side}`}>{sideName[p.side]}</span>
                      </td>
                      <td className="dp-point">
                        {p.point || <span style={{ color: "var(--muted)" }}>—</span>}
                        {p.linkedinCommentUrl ? (
                          <>
                            <br />
                            <a href={p.linkedinCommentUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, fontSize: 12 }}>
                              LinkedIn comment ↗
                            </a>
                          </>
                        ) : null}
                      </td>
                      <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{fmtDate(p.joinedAt)}</td>
                      <td>
                        <button type="button" className={`a-btn a-btn--sm ${p.attended ? "" : "a-btn--ghost"}`} onClick={() => toggleAttended(p)}>
                          {p.attended ? "✓ Yes" : "Mark"}
                        </button>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(p)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      ) : null}
    </>
  );
}
