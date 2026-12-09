"use client";

import { useState } from "react";

const FALLBACK_EMAIL = "mayank@geekcreativeagency.com";

const css = `
.nl-form{display:flex;flex-direction:column;gap:10px}
.nl-row{display:flex;gap:10px}
.nl-form input{width:320px;padding:16px 22px;border-radius:999px;border:1px solid transparent;background:var(--maroon);color:var(--cream);outline:none}
.nl-form input::placeholder{color:var(--sand);opacity:.6}
.nl-form input:focus{border-color:var(--gold)}
.nl-msg{font-size:14px;color:var(--sand)}
.nl-msg.is-error{color:#F2B8B5}
@media (max-width: 900px){
  .nl-row{flex-direction:column}
  .nl-form input{width:100%}
}
`;

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", msg: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState({ status: "error", msg: "Please enter a valid email." });
      return;
    }

    setState({ status: "loading", msg: "" });
    try {
      const res = await fetch("/backend/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "blog" }),
      });
      // No backend connected to this website: open the email app like before
      if (res.status === 404) {
        setState({ status: "idle", msg: "" });
        window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent("Subscribe me")}&body=${encodeURIComponent(email.trim())}`;
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not subscribe. Please try again.");
      setEmail("");
      setState({ status: "done", msg: "You're subscribed. Thank you!" });
    } catch (err) {
      setState({ status: "error", msg: err.message === "Failed to fetch" ? "Could not reach the server. Please try again." : err.message });
    }
  };

  return (
    <form className="nl-form" onSubmit={submit} noValidate>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="nl-row">
        <label htmlFor="news-email" style={{ position: "absolute", left: -9999 }}>
          Email
        </label>
        <input
          id="news-email"
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state.status === "error") setState({ status: "idle", msg: "" });
          }}
          autoComplete="email"
        />
        <button type="submit" className="btn btn--gold" disabled={state.status === "loading"}>
          {state.status === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {state.msg ? (
        <p className={`nl-msg${state.status === "error" ? " is-error" : ""}`} role="status">
          {state.msg}
        </p>
      ) : null}
    </form>
  );
}
