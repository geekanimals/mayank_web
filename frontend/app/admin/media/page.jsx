"use client";

import { useEffect, useRef, useState } from "react";
import { api, fmtSize } from "../_lib/api";
import { Spinner, useToast } from "../_components/ui";

const css = `
.ml-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.ml-item{background:var(--white);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.ml-item img{width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--sand);display:block}
.ml-info{padding:12px;display:flex;flex-direction:column;gap:8px}
.ml-info b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ml-info small{font-size:12px;color:var(--muted)}
.ml-drop{border:2px dashed var(--line);border-radius:18px;padding:28px;text-align:center;color:var(--muted);font-size:14px;margin-bottom:20px;transition:border-color .2s,background .2s}
.ml-drop.is-over{border-color:var(--gold);background:#fff8e8}
`;

export default function MediaLibrary() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    api
      .get("/media")
      .then((d) => setItems(d.media))
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  const uploadFiles = async (files) => {
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    setBusy(true);
    try {
      const d = await api.upload("/media", fd);
      setItems((l) => [...d.media, ...(l || [])]);
      toast(`${d.media.length} image${d.media.length > 1 ? "s" : ""} uploaded`);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const copy = async (m) => {
    try {
      await navigator.clipboard.writeText(m.absUrl);
      toast("Image link copied");
    } catch {
      window.prompt("Copy this link:", m.absUrl);
    }
  };

  const remove = async (m) => {
    if (!window.confirm("Delete this image?")) return;
    try {
      await api.del(`/media/${m._id}`);
      setItems((l) => l.filter((x) => x._id !== m._id));
      toast("Image deleted");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">All uploaded images</h1>
          <p className="a-sub">Every image you have uploaded. You normally upload straight inside a post or page — use this page to clean up old images.</p>
        </div>
        <button type="button" className="a-btn a-btn--gold" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : "Upload images"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          hidden
          onChange={(e) => {
            uploadFiles([...(e.target.files || [])]);
            e.target.value = "";
          }}
        />
      </div>

      <div
        className={`ml-drop${over ? " is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          uploadFiles([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/")));
        }}
      >
        Drag &amp; drop images here — JPG, PNG, WEBP, GIF or AVIF, up to 8 MB each
      </div>

      {items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="a-card">
          <p className="a-empty">No images uploaded yet.</p>
        </div>
      ) : (
        <div className="ml-grid">
          {items.map((m) => (
            <div className="ml-item" key={m._id}>
              <img src={m.url} alt={m.alt || m.originalName} loading="lazy" />
              <div className="ml-info">
                <b title={m.originalName}>{m.originalName || m.filename}</b>
                <small>{fmtSize(m.size)}</small>
                <div className="a-row" style={{ gap: 6 }}>
                  <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => copy(m)}>
                    Copy link
                  </button>
                  <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => remove(m)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
