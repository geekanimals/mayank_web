"use client";

import { createContext, useCallback, useContext, useState } from "react";

/* Shared admin styles (scoped with the a- prefix so they never touch the website) */
export const adminCss = `
.admin-root{--red:#B3261E;--green:#2F7D32;font-family:var(--sans);color:var(--ink);background:var(--cream);min-height:100vh}
.a-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 18px;border-radius:999px;border:1.5px solid transparent;font-size:14px;font-weight:600;cursor:pointer;background:var(--ink);color:var(--cream);transition:background .2s,opacity .2s;white-space:nowrap}
.a-btn:hover{background:var(--maroon)}
.a-btn:disabled{opacity:.5;cursor:not-allowed}
.a-btn--ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.a-btn--ghost:hover{background:var(--white);border-color:var(--ink)}
.a-btn--gold{background:var(--gold);color:var(--ink)}
.a-btn--gold:hover{background:#f0c260}
.a-btn--danger{background:transparent;color:var(--red);border-color:#e7c3c0}
.a-btn--danger:hover{background:#fbeceb}
.a-btn--sm{padding:7px 13px;font-size:13px}
.a-card{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:24px}
.a-h1{font-family:var(--serif);font-weight:700;font-size:32px;line-height:1.2}
.a-sub{color:var(--muted);font-size:14px;margin-top:4px;display:inline-block}
.a-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:24px;flex-wrap:wrap}
.a-field{display:flex;flex-direction:column;gap:6px}
.a-field label{font-size:13px;font-weight:600}
.a-field small{font-size:12px;color:var(--muted)}
.a-input{width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--cream);font-size:14px;outline:none;transition:border-color .2s,box-shadow .2s}
.a-input:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(232,180,74,.25)}
textarea.a-input{resize:vertical;min-height:90px;line-height:1.6}
.a-table{width:100%;border-collapse:collapse;font-size:14px}
.a-table th{text-align:left;font-size:12px;font-weight:600;letter-spacing:.5px;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
.a-table td{padding:12px;border-bottom:1px solid var(--sand);vertical-align:middle}
.a-table tr:last-child td{border-bottom:0}
.a-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;background:var(--sand);color:var(--maroon);white-space:nowrap}
.a-badge--green{background:#E6F2E6;color:var(--green)}
.a-badge--gold{background:#FBEFD3;color:#8A5A00}
.a-badge--red{background:#fbeceb;color:var(--red)}
.a-empty{padding:48px 20px;text-align:center;color:var(--muted);font-size:14px}
.a-err{padding:12px 14px;border-radius:12px;background:#fbeceb;color:var(--red);font-size:14px}
.a-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.a-tabs{display:flex;gap:6px;flex-wrap:wrap}
.a-tab{padding:8px 14px;border-radius:999px;background:var(--white);border:1px solid var(--line);font-size:13px;font-weight:600;cursor:pointer}
.a-tab.is-active{background:var(--ink);color:var(--cream);border-color:var(--ink)}
.a-toasts{position:fixed;right:20px;bottom:20px;display:flex;flex-direction:column;gap:10px;z-index:200}
.a-toast{padding:12px 16px;border-radius:14px;background:var(--ink);color:var(--cream);font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);max-width:360px}
.a-toast--error{background:var(--red)}
.a-spinner{width:22px;height:22px;border-radius:50%;border:3px solid var(--sand);border-top-color:var(--ink);animation:aspin .8s linear infinite;margin:40px auto}
@keyframes aspin{to{transform:rotate(360deg)}}
`;

const ToastCtx = createContext(() => {});

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, type = "ok") => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, text, type }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="a-toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`a-toast${t.type === "error" ? " a-toast--error" : ""}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

export function Spinner() {
  return <div className="a-spinner" aria-label="Loading" />;
}

export function StatusBadge({ status }) {
  const map = { published: "green", new: "gold", replied: "green", draft: "", read: "" };
  return <span className={`a-badge${map[status] ? ` a-badge--${map[status]}` : ""}`}>{status}</span>;
}
