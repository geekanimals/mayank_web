"use client";

import Link from "next/link";
import { useState } from "react";

const css = `
.login{background:var(--cream);padding:100px 0}
.login__card{display:grid;grid-template-columns:560px 1fr;background:var(--white);border:1px solid var(--line);border-radius:32px;overflow:hidden}
.login__brand{position:relative;overflow:hidden;background:var(--ink);color:var(--cream);padding:56px;display:flex;flex-direction:column;justify-content:flex-end;gap:18px;min-height:600px}
.login__brand i{position:absolute;border-radius:50%;border:1.5px solid var(--gold);left:420px;top:160px;transform:translate(-50%,-50%)}
.login__brand i:nth-of-type(1){width:300px;height:300px;opacity:.2}
.login__brand i:nth-of-type(2){width:200px;height:200px;opacity:.35}
.login__brand i:nth-of-type(3){width:100px;height:100px;opacity:.7}
.login__brand h2{position:relative;font-family:var(--serif);font-weight:600;font-size:44px;line-height:1.18}
.login__brand h2 em{display:block;font-style:italic;color:var(--gold)}
.login__brand p{position:relative;font-size:16px;line-height:1.6;color:var(--sand);opacity:.8;max-width:420px}

.login__form{padding:64px;display:flex;flex-direction:column;gap:18px}
.login__form h1{font-family:var(--serif);font-weight:600;font-size:40px}
.login__switch{font-size:14px;color:var(--muted)}
.login__switch button{background:none;border:0;color:var(--maroon);font-weight:600;cursor:pointer;padding:0}
.login__social{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:15px 20px;border-radius:999px;border:1px solid var(--line);background:var(--white);font-size:15px;font-weight:600;cursor:pointer;transition:border-color .2s ease}
.login__social:hover{border-color:var(--ink)}
.login__or{display:flex;align-items:center;gap:12px;font-size:12px;font-weight:600;color:var(--muted)}
.login__or::before,.login__or::after{content:"";flex:1;height:1px;background:var(--line)}
.lfield{display:flex;flex-direction:column;gap:8px}
.lfield label{font-size:13px;font-weight:600}
.lfield input{width:100%;padding:15px 16px;border-radius:14px;border:1px solid var(--line);background:var(--cream);font-size:15px;outline:none;transition:border-color .2s ease,box-shadow .2s ease}
.lfield input:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(232,180,74,.25)}
.lfield.has-error input{border-color:#B3261E}
.lfield small{font-size:12px;color:#B3261E}
.login__forgot{align-self:flex-start;font-size:13px;font-weight:600;color:var(--maroon);background:none;border:0;cursor:pointer;padding:0}
.login__note{font-size:12px;line-height:1.5;color:var(--muted)}
.login__msg{padding:14px 16px;border-radius:14px;background:var(--sand);color:var(--maroon);font-size:14px;line-height:1.5}

@media (max-width: 1100px){
  .login__card{grid-template-columns:1fr 1fr}
  .login__brand{padding:40px}
}
@media (max-width: 900px){
  .login{padding:48px 0 64px}
  .login__card{grid-template-columns:1fr;border-radius:24px}
  .login__brand{display:none}
  .login__form{padding:32px 24px}
  .login__form h1{font-size:30px}
}
`;

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");

  const isSignup = mode === "signup";

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const er = {};
    if (isSignup && !form.name.trim()) er.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = "Please enter a valid email.";
    if (form.password.length < 6) er.password = "Password must be at least 6 characters.";
    setErrors(er);
    if (Object.keys(er).length) return;
    // TODO: connect to your auth provider (Wix Members / NextAuth / Supabase etc.)
    setMsg(isSignup ? "Account details look good — connect your auth provider to create the account." : "Details look good — connect your auth provider to sign in.");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="login">
        <div className="container">
          <div className="login__card">
            <div className="login__brand">
              <i /><i /><i />
              <span className="eyebrow" style={{ position: "relative", color: "var(--gold)" }}>Members</span>
              <h2>
                Join the collective.
                <em>Small, real systems — built together.</em>
              </h2>
              <p>Members can join groups, ask silent questions and follow field notes.</p>
            </div>

            <form className="login__form" onSubmit={onSubmit} noValidate>
              <h1>{isSignup ? "Sign up" : "Log in"}</h1>
              <p className="login__switch">
                {isSignup ? "Already a member? " : "New here? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(isSignup ? "login" : "signup");
                    setErrors({});
                    setMsg("");
                  }}
                >
                  {isSignup ? "Log in" : "Sign up"}
                </button>
              </p>

              <button type="button" className="login__social" onClick={() => setMsg("Connect Google sign-in in your auth provider.")}>
                <span aria-hidden="true">G</span> Continue with Google
              </button>
              <button type="button" className="login__social" onClick={() => setMsg("Connect Facebook sign-in in your auth provider.")}>
                <span aria-hidden="true">f</span> Continue with Facebook
              </button>

              <div className="login__or">or with email</div>

              {isSignup ? (
                <div className={`lfield${errors.name ? " has-error" : ""}`}>
                  <label htmlFor="name">Full name</label>
                  <input id="name" value={form.name} onChange={update("name")} placeholder="Your name" autoComplete="name" />
                  {errors.name ? <small>{errors.name}</small> : null}
                </div>
              ) : null}

              <div className={`lfield${errors.email ? " has-error" : ""}`}>
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" autoComplete="email" />
                {errors.email ? <small>{errors.email}</small> : null}
              </div>

              <div className={`lfield${errors.password ? " has-error" : ""}`}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={update("password")}
                  placeholder="••••••••"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                />
                {errors.password ? <small>{errors.password}</small> : null}
              </div>

              {!isSignup ? (
                <button type="button" className="login__forgot" onClick={() => setMsg("Password reset will be sent once your auth provider is connected.")}>
                  Forgot password?
                </button>
              ) : null}

              {msg ? <p className="login__msg">{msg}</p> : null}

              <button type="submit" className="btn btn--dark btn--block">
                {isSignup ? "Create account" : "Log in"}
              </button>
              <p className="login__note">
                By continuing you agree to the Terms &amp; Conditions and Privacy Policy. <Link href="/" style={{ fontWeight: 600 }}>Back to home</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
