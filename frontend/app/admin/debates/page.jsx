"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, fmtDate } from "../_lib/api";
import { Spinner, useToast } from "../_components/ui";

const css = `
.dl-phase{display:inline-flex;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:var(--cream);white-space:nowrap}
.dl-phase.live{background:#C62828;color:#fff}
.dl-phase.upcoming{background:#321010;color:#FFCA4D}
.dl-phase.draft{background:#ECE3DA}
.dl-phase.cancelled{background:#FBE9E7;color:#8C1D18}
.dl-title{font-weight:600}
.dl-title small{display:block;font-weight:500;color:var(--muted);font-size:12px;margin-top:2px}
.dl-cal{font-size:12px;font-weight:600}
.dl-cal.ok{color:#1E5E22}
.dl-cal.bad{color:#B3261E}
.dl-banner{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px 18px;border-radius:16px;background:#FFF4D6;color:#6B4A00;margin-bottom:16px;font-size:14px}
`;

const PHASE = { live: "Live now", upcoming: "Upcoming", completed: "Finished", draft: "Draft", cancelled: "Cancelled" };

export default function Debates() {
  const toast = useToast();
  const [data, setData] = useState(null);

  const load = () =>
    api
      .get("/debates")
      .then(setData)
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (d) => {
    if (!window.confirm(`Delete “${d.title}”? Everyone who joined is removed. This can't be undone.`)) return;
    try {
      await api.del(`/debates/${d.id}`);
      toast("Debate deleted");
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">Debates</h1>
          <p className="a-sub">Topics from LinkedIn. People join on the website (login needed) and debate on Google Meet.</p>
        </div>
        <Link href="/admin/debates/new" className="a-btn a-btn--gold">
          + New debate
        </Link>
      </div>

      <div className="a-card" style={{ padding: 8, overflowX: "auto" }}>
        {data === null ? (
          <Spinner />
        ) : data.debates.length === 0 ? (
          <p className="a-empty">No debates yet. Create the first one and share its link on LinkedIn.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Debate</th>
                <th>When (IST)</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Meeting link</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.debates.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Link href={`/admin/debates/${d.id}`} className="dl-title">
                      {d.title}
                      <small>
                        {d.sideA} vs {d.sideB}
                      </small>
                    </Link>
                  </td>
                  <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{fmtDate(d.startAt)}</td>
                  <td>
                    <span className={`dl-phase ${d.phase}`}>{PHASE[d.phase] || d.phase}</span>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <b>{d.counts.total}</b>{" "}
                    <span style={{ color: "var(--muted)", fontSize: 12 }}>
                      ({d.counts.a} / {d.counts.b} / {d.counts.listen} listening)
                    </span>
                  </td>
                  <td>
                    {d.meetLink ? (
                      <span className="dl-cal ok">✓ Added</span>
                    ) : d.status === "published" && d.phase !== "completed" ? (
                      <span className="dl-cal bad">Not added yet</span>
                    ) : (
                      <span className="dl-cal" style={{ color: "var(--muted)" }}>
                        —
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Link href={`/admin/debates/${d.id}`} className="a-btn a-btn--ghost a-btn--sm">
                      Edit
                    </Link>{" "}
                    {d.status !== "draft" ? (
                      <a href={`/debates/${d.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost a-btn--sm">
                        View ↗
                      </a>
                    ) : null}{" "}
                    <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(d)}>
                      Delete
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
