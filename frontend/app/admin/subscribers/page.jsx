"use client";

import { useEffect, useState } from "react";
import { api, csvUrl, fmtDate } from "../_lib/api";
import { Spinner, useToast } from "../_components/ui";

export default function Subscribers() {
  const toast = useToast();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api
      .get("/subscribers")
      .then((d) => setItems(d.subscribers))
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.email}?`)) return;
    try {
      await api.del(`/subscribers/${s._id}`);
      setItems((l) => l.filter((x) => x._id !== s._id));
      toast("Subscriber removed");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-h1">Subscribers</h1>
          <p className="a-sub">Emails from the “Small, real systems — straight to your inbox” form on the blog.</p>
        </div>
        <a href={csvUrl("/subscribers/export.csv")} className="a-btn a-btn--ghost">
          Export CSV
        </a>
      </div>
      <div className="a-card" style={{ padding: 8, overflowX: "auto" }}>
        {items === null ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="a-empty">No subscribers yet.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Subscribed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 600 }}>{s.email}</td>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(s.createdAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(s)}>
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
