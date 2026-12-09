"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../_lib/api";

const css = `
.lg{min-height:100vh;display:grid;place-items:center;padding:24px}
.lg-card{width:100%;max-width:420px;background:var(--white);border:1px solid var(--line);border-radius:28px;padding:40px;display:flex;flex-direction:column;gap:18px}
.lg-card span{font-size:12px;letter-spacing:2px;font-weight:700;color:var(--gold)}
.lg-card h1{font-family:var(--serif);font-size:32px;line-height:1.2}
@media (max-width: 500px){.lg-card{padding:28px 22px}}
`;

/* Only allow redirects back into the admin panel (no open redirects) */
function safeNext() {
  if (typeof window === "undefined") return "/admin";
  const next = new URLSearchParams(window.location.search).get("next") || "";
  return /^\/admin(\/[\w\-/]*)?$/.test(next) && next !== "/admin/login" ? next : "/admin";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/login", { email, password });
      setPassword("");
      router.replace(safeNext());
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="lg">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <form className="lg-card" onSubmit={submit}>
        <span>MAYANKAGARWAL.ORG</span>
        <h1>Admin login</h1>
        <div className="a-field">
          <label htmlFor="email">Email</label>
          <input id="email" className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </div>
        <div className="a-field">
          <label htmlFor="password">Password</label>
          <input id="password" className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        {error ? (
          <div className="a-err" role="alert">
            {error}
          </div>
        ) : null}
        <button className="a-btn" type="submit" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
