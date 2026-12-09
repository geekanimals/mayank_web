"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, fmtDate } from "../_lib/api";
import { Spinner, StatusBadge, useToast } from "../_components/ui";

const css = `
.ps-search{max-width:280px}
.ps-title{font-weight:600}
.ps-title small{display:block;font-weight:400;font-size:12px;color:var(--muted)}
.ps-thumb{width:56px;height:40px;border-radius:8px;background:var(--sand) center/cover no-repeat;flex-shrink:0}
@media (max-width: 800px){.ps-hide{display:none}}
`;

export default function Posts() {
  const toast = useToast();
  const [posts, setPosts] = useState(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    api
      .get(`/posts?${params}`)
      .then((d) => setPosts(d.posts))
      .catch((e) => toast(e.message, "error"));
  }, [status, q, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    try {
      await api.del(`/posts/${p._id}`);
      toast("Post deleted");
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
          <h1 className="a-h1">Blog posts</h1>
          <p className="a-sub">Field Notes on the website. Only published posts are visible to visitors.</p>
        </div>
        <Link href="/admin/posts/new" className="a-btn">
          + New post
        </Link>
      </div>

      <div className="a-row" style={{ marginBottom: 16, justifyContent: "space-between" }}>
        <div className="a-tabs">
          {[
            ["", "All"],
            ["published", "Published"],
            ["draft", "Drafts"],
          ].map(([v, l]) => (
            <button type="button" key={l} className={`a-tab${status === v ? " is-active" : ""}`} onClick={() => setStatus(v)}>
              {l}
            </button>
          ))}
        </div>
        <input className="a-input ps-search" placeholder="Search by title…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="a-card" style={{ padding: 8, overflowX: "auto" }}>
        {posts === null ? (
          <Spinner />
        ) : posts.length === 0 ? (
          <p className="a-empty">No posts found.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Post</th>
                <th className="ps-hide">Tag</th>
                <th>Status</th>
                <th className="ps-hide">Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Link href={`/admin/posts/${p._id}`} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <span className="ps-thumb" style={{ backgroundColor: p.tone, backgroundImage: p.coverImage ? `url("${p.coverImage}")` : "none" }} />
                      <span className="ps-title">
                        {p.title}
                        <small>/blog/{p.slug}</small>
                      </span>
                    </Link>
                  </td>
                  <td className="ps-hide">{p.tag}</td>
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="ps-hide" style={{ whiteSpace: "nowrap", color: "var(--muted)" }}>
                    {fmtDate(p.updatedAt)}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Link href={`/admin/posts/${p._id}`} className="a-btn a-btn--ghost a-btn--sm">
                      Edit
                    </Link>{" "}
                    <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(p)}>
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
