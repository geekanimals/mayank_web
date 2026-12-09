"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../_lib/api";
import { Spinner, useToast } from "./ui";
import { ImageField } from "./MediaPicker";

/*
  Blog post editor — everything for one post in one place, in the same order
  the post appears on the website:
  1 Title & link · 2 Summary · 3 Category & tags · 4 Cover image · 5 Article · 6 Publish
*/

const TONES = [
  ["#EADFCC", "Sand"],
  ["#E3D3BA", "Wheat"],
  ["#D9C6A8", "Tan"],
];

const BLOCK_TYPES = [
  ["p", "Paragraph"],
  ["h", "Heading"],
  ["quote", "Quote"],
  ["image", "Image"],
];

const EMPTY = { title: "", slug: "", excerpt: "", tag: "", tags: "", tone: TONES[0][0], coverImage: "", status: "draft", body: [{ type: "p", text: "" }] };

const css = `
.pe{max-width:860px;display:flex;flex-direction:column;gap:18px}
.pe-step{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:14px}
.pe-step-h{display:flex;align-items:center;gap:12px}
.pe-step-h b{width:28px;height:28px;border-radius:50%;background:var(--gold);color:var(--ink);display:grid;place-items:center;font-size:13px;flex-shrink:0}
.pe-step-h h2{font-family:var(--serif);font-size:20px}
.pe-step-h small{font-size:13px;color:var(--muted);margin-left:auto}
.pe-title{font-family:var(--serif);font-size:28px;font-weight:600}
.pe-link{font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pe-link input{width:auto;flex:1;min-width:200px;padding:7px 10px;font-size:13px}
.pe-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pe-block{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--cream);display:flex;flex-direction:column;gap:10px}
.pe-block-bar{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
.pe-block-bar select{width:auto;padding:7px 10px;background:var(--white)}
.pe-block textarea{background:var(--white)}
.pe-icon{width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:var(--white);cursor:pointer;font-size:14px}
.pe-icon:hover{border-color:var(--ink)}
.pe-icon:disabled{opacity:.35;cursor:not-allowed}
.pe-h{font-family:var(--serif);font-size:20px;font-weight:600}
.pe-q{font-family:var(--serif);font-style:italic;font-size:18px;border-left:4px solid var(--gold) !important}
.pe-add{display:flex;gap:8px;flex-wrap:wrap;padding-top:4px}
.pe-tones{display:flex;gap:8px;align-items:center}
.pe-tone{width:36px;height:36px;border-radius:10px;border:2px solid transparent;cursor:pointer}
.pe-tone.is-active{border-color:var(--ink)}
.pe-bar{position:sticky;bottom:0;z-index:20;background:var(--white);border:1px solid var(--line);border-radius:20px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;box-shadow:0 -6px 24px rgba(31,19,17,.06)}
@media (max-width: 700px){.pe-two{grid-template-columns:1fr}.pe-step{padding:18px}}
`;

function Step({ n, title, hint, children }) {
  return (
    <section className="pe-step">
      <div className="pe-step-h">
        <b>{n}</b>
        <h2>{title}</h2>
        {hint ? <small>{hint}</small> : null}
      </div>
      {children}
    </section>
  );
}

function Block({ block, index, total, onChange, onMove, onRemove }) {
  const set = (patch) => onChange(index, { ...block, ...patch });
  return (
    <div className="pe-block">
      <div className="pe-block-bar">
        <select className="a-input" value={block.type} onChange={(e) => set({ type: e.target.value })} aria-label="Block type">
          {BLOCK_TYPES.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <div className="a-row" style={{ gap: 6 }}>
          <button type="button" className="pe-icon" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up">
            ↑
          </button>
          <button type="button" className="pe-icon" onClick={() => onMove(index, 1)} disabled={index === total - 1} aria-label="Move down">
            ↓
          </button>
          <button type="button" className="pe-icon" onClick={() => onRemove(index)} aria-label="Remove block">
            ✕
          </button>
        </div>
      </div>
      {block.type === "image" ? (
        <>
          <ImageField value={block.url} onChange={(url) => set({ url })} size="lg" />
          <input className="a-input" style={{ background: "var(--white)" }} placeholder="Caption (optional)" value={block.caption || ""} onChange={(e) => set({ caption: e.target.value })} />
        </>
      ) : (
        <textarea
          className={`a-input${block.type === "h" ? " pe-h" : block.type === "quote" ? " pe-q" : ""}`}
          rows={block.type === "p" ? 5 : 2}
          placeholder={block.type === "h" ? "Heading" : block.type === "quote" ? "Quote text" : "Write a paragraph…"}
          value={block.text}
          onChange={(e) => set({ text: e.target.value })}
        />
      )}
    </div>
  );
}

export default function PostEditor({ id }) {
  const toast = useToast();
  const router = useRouter();
  const [post, setPost] = useState(id ? null : EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .get(`/posts/${id}`)
      .then((d) =>
        setPost({
          ...EMPTY,
          ...d.post,
          tags: (d.post.tags || []).join(", "),
          body: d.post.body?.length ? d.post.body : EMPTY.body,
        })
      )
      .catch((e) => setError(e.message));
  }, [id]);

  if (error && !post) return <div className="a-err">{error}</div>;
  if (!post) return <Spinner />;

  const set = (patch) => setPost((p) => ({ ...p, ...patch }));
  const setBlock = (i, b) => set({ body: post.body.map((x, j) => (j === i ? b : x)) });
  const moveBlock = (i, dir) => {
    const body = [...post.body];
    const [b] = body.splice(i, 1);
    body.splice(i + dir, 0, b);
    set({ body });
  };
  const removeBlock = (i) => set({ body: post.body.filter((_, j) => j !== i) });
  const addBlock = (type) => set({ body: [...post.body, { type, text: "", url: "", caption: "" }] });

  const save = async (status) => {
    setError("");
    if (!post.title.trim()) {
      setError("Please add a title (step 1).");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...post, status: status || post.status };
      const d = id ? await api.put(`/posts/${id}`, payload) : await api.post("/posts", payload);
      toast(payload.status === "published" ? "Post is live on the website" : "Draft saved");
      if (!id) router.replace(`/admin/posts/${d.post._id}`);
      else set({ ...d.post, tags: (d.post.tags || []).join(", ") });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const isLive = post.status === "published";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <Link href="/admin/posts" className="a-sub">
            ← All posts
          </Link>
          <h1 className="a-h1">{id ? "Edit post" : "Write a new post"}</h1>
        </div>
        {id && isLive && post.slug ? (
          <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost">
            View on website ↗
          </a>
        ) : null}
      </div>

      {error ? (
        <div className="a-err" style={{ marginBottom: 16, maxWidth: 860 }} role="alert">
          {error}
        </div>
      ) : null}

      <div className="pe">
        <Step n="1" title="Title">
          <input className="a-input pe-title" placeholder="Post title" value={post.title} onChange={(e) => set({ title: e.target.value })} aria-label="Title" />
          <div className="pe-link">
            <span>Page link: /blog/</span>
            <input className="a-input" placeholder="made from the title" value={post.slug} onChange={(e) => set({ slug: e.target.value })} aria-label="Link" />
          </div>
        </Step>

        <Step n="2" title="Summary" hint="Shown on the blog list and under the title">
          <textarea className="a-input" rows={3} maxLength={400} placeholder="One or two lines about the post" value={post.excerpt} onChange={(e) => set({ excerpt: e.target.value })} aria-label="Summary" />
        </Step>

        <Step n="3" title="Category & tags">
          <div className="pe-two">
            <div className="a-field">
              <label htmlFor="tag">Category</label>
              <input id="tag" className="a-input" placeholder="e.g. Leadership" value={post.tag} onChange={(e) => set({ tag: e.target.value })} />
              <small>Used for the filter on the blog page.</small>
            </div>
            <div className="a-field">
              <label htmlFor="tags">Tags</label>
              <input id="tags" className="a-input" placeholder="Leadership, ESG, India" value={post.tags} onChange={(e) => set({ tags: e.target.value })} />
              <small>Comma separated, shown under the article.</small>
            </div>
          </div>
        </Step>

        <Step n="4" title="Cover image" hint="Top of the post + blog cards">
          <ImageField value={post.coverImage} onChange={(coverImage) => set({ coverImage })} size="lg" />
          <div className="pe-tones">
            <small style={{ color: "var(--muted)", fontSize: 13 }}>No cover? Card colour:</small>
            {TONES.map(([v, l]) => (
              <button type="button" key={v} title={l} aria-label={l} className={`pe-tone${post.tone === v ? " is-active" : ""}`} style={{ background: v }} onClick={() => set({ tone: v })} />
            ))}
          </div>
        </Step>

        <Step n="5" title="Article" hint="Paragraphs, headings, quotes and images — in order">
          {post.body.map((b, i) => (
            <Block key={i} block={b} index={i} total={post.body.length} onChange={setBlock} onMove={moveBlock} onRemove={removeBlock} />
          ))}
          <div className="pe-add">
            {BLOCK_TYPES.map(([v, l]) => (
              <button type="button" key={v} className="a-btn a-btn--ghost a-btn--sm" onClick={() => addBlock(v)}>
                + {l}
              </button>
            ))}
          </div>
        </Step>

        <div className="pe-bar">
          <div className="a-row">
            <b style={{ fontSize: 14 }}>6 · Publish</b>
            <span className={`a-badge${isLive ? " a-badge--green" : ""}`}>{isLive ? "Live on website" : "Draft (not visible)"}</span>
          </div>
          <div className="a-row">
            <button type="button" className="a-btn a-btn--ghost" onClick={() => save("draft")} disabled={saving}>
              {isLive ? "Unpublish" : "Save draft"}
            </button>
            <button type="button" className="a-btn a-btn--gold" onClick={() => save("published")} disabled={saving}>
              {saving ? "Saving…" : isLive ? "Save changes" : "Publish"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
