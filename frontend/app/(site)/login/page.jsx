"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe, socialLoginHref, loginWithPassword, loginErrorMessage } from "@/app/lib/user";

const css = `
.login{background:var(--paper);padding:90px 0 110px}
.login__card{display:grid;grid-template-columns:480px 1fr;background:var(--white);border:1px solid var(--line);border-radius:32px;overflow:hidden}
.login__brand{position:relative;overflow:hidden;background:#0A0A0A;color:#FFFFFF;padding:52px 48px;display:flex;flex-direction:column;justify-content:space-between;gap:36px}
.login__brand i{position:absolute;border-radius:50%;border:1.5px solid #DFF69C;right:-90px;top:-90px;pointer-events:none}
.login__brand i:nth-of-type(1){width:320px;height:320px;opacity:.15}
.login__brand i:nth-of-type(2){width:220px;height:220px;opacity:.28;right:-40px;top:-40px}
.login__brand h2{position:relative;font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:40px;line-height:1.18;margin-top:14px}
.login__brand h2 em{display:block;font-style:normal;color:#DFF69C}
.login__steps{position:relative;display:flex;flex-direction:column;gap:18px;list-style:none;counter-reset:step}
.login__steps li{display:grid;grid-template-columns:36px 1fr;gap:14px;align-items:start}
.login__steps li::before{counter-increment:step;content:counter(step);width:36px;height:36px;border-radius:50%;background:#DFF69C;color:#0A0A0A;font-weight:700;display:grid;place-items:center;font-size:15px}
.login__steps b{display:block;font-size:16px;font-weight:600;margin-bottom:2px}
.login__steps span{font-size:14px;line-height:1.5;opacity:.75}

.login__main{padding:52px 56px;display:flex;flex-direction:column;gap:22px}
.login__main h1{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:38px;line-height:1.15}
.login__block{display:flex;flex-direction:column;gap:12px}
.login__label{font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase}
.login__label small{display:block;margin-top:4px;font-size:14px;font-weight:500;letter-spacing:0;text-transform:none;opacity:.8}
.login__google{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;padding:16px 20px;border-radius:999px;border:1px solid var(--line);background:var(--white);font-size:16px;font-weight:600;color:#1F1F1F;cursor:pointer;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
.login__google:hover{border-color:#0A0A0A;box-shadow:0 10px 24px rgba(10,10,10,.08);transform:translateY(-1px)}
.login__google[aria-busy="true"]{opacity:.7;pointer-events:none}
.login__google svg{width:20px;height:20px;flex-shrink:0}
.login__socials{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.login__divider{display:flex;align-items:center;gap:14px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#0A0A0A}
.login__divider::before,.login__divider::after{content:"";flex:1;height:1px;background:var(--line)}

.lfield{display:flex;flex-direction:column;gap:8px}
.lfield label{font-size:13px;font-weight:600}
.lfield__wrap{position:relative}
.lfield input{width:100%;padding:15px 16px;border-radius:14px;border:1px solid var(--line);background:var(--cream);font-size:15px;outline:none;transition:border-color .2s ease,box-shadow .2s ease}
.lfield input:focus{border-color:#0A0A0A;box-shadow:0 0 0 3px rgba(223,246,156,.35)}
.lfield__wrap input{padding-right:70px}
.lfield__eye{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:0;font-size:13px;font-weight:600;color:#0A0A0A;cursor:pointer;padding:6px 8px}
.login__submit{width:100%;margin-top:4px}
.login__submit[disabled]{opacity:.7;cursor:wait}
.login__help{font-size:13px;line-height:1.6;padding:14px 16px;border-radius:14px;background:var(--cream)}
.login__help b{font-weight:700}
.login__note{font-size:12px;line-height:1.6;opacity:.8}
.login__note a,.login__help a{font-weight:600;text-decoration:underline;text-underline-offset:2px}
.login__msg{padding:14px 16px;border-radius:14px;background:#FBE9E7;color:#8C1D18;font-size:14px;line-height:1.5}

@media (max-width: 1100px){
  .login__card{grid-template-columns:400px 1fr}
  .login__brand{padding:40px 32px}
  .login__main{padding:40px}
}
@media (max-width: 900px){
  .login{padding:40px 0 64px}
  .login__card{grid-template-columns:1fr;border-radius:24px}
  .login__brand{order:2;padding:28px 22px;gap:22px}
  .login__brand h2{font-size:28px}
  .login__main{padding:28px 22px}
  .login__main h1{font-size:30px}
  .login__socials{grid-template-columns:1fr}
}
`;

/* Google's "G" mark, as required by Google's sign-in branding guidelines */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/* LinkedIn's "in" mark */
function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        fill="#FFFFFF"
        d="M7.1 9.4h-2.6V18h2.6V9.4zM5.8 5.3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM18.9 13.2c0-2.3-.5-4-3.2-4-1.3 0-2.2.7-2.5 1.4h-.1V9.4h-2.5V18h2.6v-4.3c0-1.1.2-2.2 1.6-2.2s1.4 1.3 1.4 2.3V18h2.6v-4.8z"
      />
    </svg>
  );
}

const safeNext = (n) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/profile");

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [next, setNext] = useState("/profile");
  const [going, setGoing] = useState(""); // which provider button was clicked
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("error");
    if (code) setError(loginErrorMessage(code, params.get("via")));
    const n = safeNext(params.get("next"));
    setNext(n);
    // Already signed in? Go straight on
    fetchMe().then((u) => {
      if (u && !code) router.replace(n);
    });
  }, [router]);

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (error) setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) || !form.password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await loginWithPassword(form.email.trim(), form.password);
      router.replace(next);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="login">
        <div className="container">
          <div className="login__card">
            <aside className="login__brand">
              <i />
              <i />
              <div style={{ position: "relative" }}>
                <span className="eyebrow" style={{ color: "#DFF69C" }}>
                  Members
                </span>
                <h2>
                  Join the collective.
                  <em>Small, real systems — built together.</em>
                </h2>
              </div>
              <ol className="login__steps" aria-label="How logging in works">
                <li>
                  <div>
                    <b>Create your account with Google or LinkedIn</b>
                    <span>Your first login is always with Google or LinkedIn. One click, no form to fill.</span>
                  </div>
                </li>
                <li>
                  <div>
                    <b>Set a password on your profile</b>
                    <span>Open your profile and choose a password for your account.</span>
                  </div>
                </li>
                <li>
                  <div>
                    <b>Next time, use email &amp; password</b>
                    <span>Log in below with your email and that password — or keep using Google or LinkedIn.</span>
                  </div>
                </li>
              </ol>
            </aside>

            <div className="login__main">
              <h1>Log in</h1>

              {error ? (
                <p className="login__msg" role="alert">
                  {error}
                </p>
              ) : null}

              <div className="login__block">
                <p className="login__label">
                  New here?
                  <small>Create your account with Google or LinkedIn. These buttons also work if you already have an account.</small>
                </p>
                <div className="login__socials">
                  <a
                    href={socialLoginHref("google", next)}
                    className="login__google"
                    aria-busy={going === "google"}
                    onClick={() => setGoing("google")}
                  >
                    <GoogleMark />
                    {going === "google" ? "Opening Google…" : "Continue with Google"}
                  </a>
                  <a
                    href={socialLoginHref("linkedin", next)}
                    className="login__google"
                    aria-busy={going === "linkedin"}
                    onClick={() => setGoing("linkedin")}
                  >
                    <LinkedInMark />
                    {going === "linkedin" ? "Opening LinkedIn…" : "Continue with LinkedIn"}
                  </a>
                </div>
              </div>

              <div className="login__divider">Existing users</div>

              <form className="login__block" onSubmit={onSubmit} noValidate>
                <p className="login__label">
                  Log in with email and password
                  <small>For members who have already set a password on their profile.</small>
                </p>
                <div className="lfield">
                  <label htmlFor="email">Email (the one from your Google or LinkedIn account)</label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={update("email")}
                    placeholder="you@email.com"
                    autoComplete="email"
                  />
                </div>
                <div className="lfield">
                  <label htmlFor="password">Password</label>
                  <div className="lfield__wrap">
                    <input
                      id="password"
                      type={show ? "text" : "password"}
                      value={form.password}
                      onChange={update("password")}
                      placeholder="Your password"
                      autoComplete="current-password"
                    />
                    <button type="button" className="lfield__eye" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>
                      {show ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn btn--dark login__submit" disabled={busy}>
                  {busy ? "Logging in…" : "Log in"}
                </button>
                <p className="login__help">
                  <b>No password yet, or forgot it?</b> Use Google or LinkedIn above, then set a new password on your profile.
                </p>
              </form>

              <p className="login__note">
                By continuing you agree to the <Link href="/terms">Terms &amp; Conditions</Link> and <Link href="/privacy">Privacy Policy</Link>.{" "}
                <Link href="/">Back to home</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
