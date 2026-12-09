"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "../_lib/api";
import { Spinner, useToast } from "./ui";

const css = `
.mp-back{position:fixed;inset:0;background:rgba(31,19,17,.5);z-index:150;display:grid;place-items:center;padding:20px}
.mp{width:100%;max-width:880px;max-height:86vh;overflow:auto;background:var(--white);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:18px}
.mp-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.mp-head h2{font-family:var(--serif);font-size:24px}
.mp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.mp-item{border:2px solid transparent;border-radius:14px;overflow:hidden;background:var(--cream);cursor:pointer;padding:0;text-align:left}
.mp-item:hover{border-color:var(--gold)}
.mp-item img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
.mp-item span{display:block;font-size:11px;color:var(--muted);padding:6px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;

/* Pick an image from the library, or upload a new one. Calls onPick(media) */
export default function MediaPicker({ onPick, onClose }) {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    api
      .get("/media")
      .then((d) => setItems(d.media))
      .catch((e) => {
        toast(e.message, "error");
        setItems([]);
      });
  }, [toast]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const upload = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    setBusy(true);
    try {
      const d = await api.upload("/media", fd);
      toast("Image uploaded");
      if (d.media.length === 1) onPick(d.media[0]);
      else setItems((l) => [...d.media, ...(l || [])]);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="mp-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="mp" role="dialog" aria-modal="true" aria-label="Choose an image">
        <div className="mp-head">
          <h2>Pick an uploaded image</h2>
          <div className="a-row">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden multiple onChange={upload} />
            <button type="button" className="a-btn a-btn--gold" onClick={() => fileRef.current?.click()} disabled={busy}>
              {busy ? "Uploading…" : "Upload new"}
            </button>
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
        {items === null ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="a-empty">No images yet — upload one.</p>
        ) : (
          <div className="mp-grid">
            {items.map((m) => (
              <button type="button" key={m._id} className="mp-item" onClick={() => onPick(m)} title={m.originalName}>
                <img src={m.url} alt={m.alt || m.originalName} loading="lazy" />
                <span>{m.originalName || m.filename}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/*
  Image box used everywhere: upload straight from the computer (one click),
  or reuse an image that was uploaded before.
*/
export function ImageField({ label, hint, value, onChange, size = "md" }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const dims = size === "lg" ? { width: "100%", height: 260 } : size === "sm" ? { width: 96, height: 96 } : { width: 200, height: 130 };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const fd = new FormData();
    fd.append("files", file);
    setBusy(true);
    try {
      const d = await api.upload("/media", fd);
      onChange(d.media[0].url);
      toast("Image uploaded");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="a-field">
      {label ? <label>{label}</label> : null}
      <div style={{ display: "flex", gap: 14, alignItems: size === "lg" ? "stretch" : "center", flexWrap: "wrap", flexDirection: size === "lg" ? "column" : "row" }}>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          title={value ? "Click to replace" : "Click to upload"}
          style={{
            ...dims,
            borderRadius: 14,
            background: value ? `center/cover no-repeat url("${value}")` : "var(--cream)",
            border: value ? "1px solid var(--line)" : "2px dashed var(--line)",
            flexShrink: 0,
            cursor: busy ? "wait" : "pointer",
            display: "grid",
            placeItems: "center",
            color: "var(--muted)",
            fontSize: 13,
            fontWeight: 600,
          }}
          aria-label={value ? "Replace image" : "Upload image"}
        >
          {busy ? "Uploading…" : value ? "" : "+ Upload image"}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={upload} />
        <div className="a-row">
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? "Uploading…" : value ? "Upload new" : "Upload from computer"}
          </button>
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => setOpen(true)} disabled={busy}>
            Pick uploaded
          </button>
          {value ? (
            <button type="button" className="a-btn a-btn--danger a-btn--sm" onClick={() => onChange("")} disabled={busy}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <small>{hint}</small> : null}
      {open ? (
        <MediaPicker
          onClose={() => setOpen(false)}
          onPick={(m) => {
            onChange(m.url);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
