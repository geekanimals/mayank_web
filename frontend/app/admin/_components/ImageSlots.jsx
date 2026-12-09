"use client";

import { useEffect, useState } from "react";
import { api } from "../_lib/api";
import { Spinner, useToast } from "./ui";
import { ImageField } from "./MediaPicker";

const css = `
.is-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;max-width:1100px}
.is-card{display:flex;flex-direction:column;gap:6px}
.is-card h3{font-family:var(--serif);font-size:18px}
.is-card p{font-size:13px;color:var(--muted);margin-bottom:8px}
`;

/* Edits the site image slots listed in `keys` (saved instantly, live within ~30 seconds) */
export default function ImageSlots({ title, sub, keys, labels = {} }) {
  const toast = useToast();
  const [slots, setSlots] = useState(null);
  const [savingKey, setSavingKey] = useState("");

  useEffect(() => {
    api
      .get("/settings")
      .then((d) => setSlots(d.slots.filter((s) => keys.includes(s.key))))
      .catch((e) => toast(e.message, "error"));
  }, [toast, keys]);

  const change = async (key, url) => {
    setSavingKey(key);
    try {
      const d = await api.put("/settings", { images: { [key]: url } });
      setSlots(d.slots.filter((s) => keys.includes(s.key)));
      toast(url ? "Saved — updates on the website within a minute" : "Image removed");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSavingKey("");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="a-head">
        <div>
          <h1 className="a-h1">{title}</h1>
          {sub ? <p className="a-sub">{sub}</p> : null}
        </div>
      </div>
      {slots === null ? (
        <Spinner />
      ) : (
        <div className="is-grid">
          {keys
            .map((k) => slots.find((s) => s.key === k))
            .filter(Boolean)
            .map((s) => (
              <div className="a-card is-card" key={s.key} style={{ opacity: savingKey === s.key ? 0.6 : 1 }}>
                <h3>{labels[s.key]?.title || s.label}</h3>
                <p>{labels[s.key]?.where || `Used on: ${s.where}`}</p>
                <ImageField value={s.url} onChange={(url) => change(s.key, url)} />
              </div>
            ))}
        </div>
      )}
    </>
  );
}
