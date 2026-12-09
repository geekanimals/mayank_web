"use client";

import { useState } from "react";

const EMAIL = "mayank@geekcreativeagency.com";
const REASONS = ["Business", "Speaking", "Collaboration", "Consulting", "Other"];

const WAYS = [
  { title: "Business", desc: "Partnerships, ventures and systems for brands that want to grow sustainably." },
  { title: "Speaking", desc: "Keynotes and panels on human systems, ESG and purpose-driven leadership." },
  { title: "Collaboration", desc: "City, civic and climate projects — from Gurugram to India 2047." },
  { title: "Consulting", desc: "Advisory for founders and corporates moving from intent to action." },
];

const css = `
.contact{background:var(--paper);padding:100px 0 120px}
.contact__grid{display:grid;grid-template-columns:minmax(0,560px) 1fr;gap:64px;align-items:start}
.contact__left{display:flex;flex-direction:column;gap:24px}
.contact__title{font-family:var(--serif);font-weight:700;letter-spacing:-.05em;text-transform:uppercase;font-size:clamp(40px,5vw,68px);line-height:.98}
.contact__title em{display:inline;font-style:normal;color:#0A0A0A;width:fit-content;background:linear-gradient(transparent 58%,var(--lime) 58%,var(--lime) 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.contact__title em::before{content:"";display:block}
.contact__details{display:flex;flex-direction:column;gap:14px;margin-top:16px}
.contact__detail{display:flex;flex-direction:column;gap:4px;padding:16px 20px;border-radius:16px;background:var(--white);border:1px solid var(--line);transition:border-color .2s ease}
a.contact__detail:hover{border-color:var(--ink)}
.contact__detail small{font-size:11px;font-weight:700;letter-spacing:2px;color:var(--muted)}
.contact__detail span{font-size:17px;font-weight:600;word-break:break-word}

.form-card{background:var(--white);border:1px solid var(--line);border-radius:28px;padding:40px;display:flex;flex-direction:column;gap:18px}
.form-card h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:28px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.field{display:flex;flex-direction:column;gap:8px}
.field label{font-size:13px;font-weight:600}
.field input,.field select,.field textarea{width:100%;padding:15px 16px;border-radius:14px;border:1px solid var(--line);background:var(--cream);font-size:15px;outline:none;transition:border-color .2s ease,box-shadow .2s ease}
.field textarea{min-height:140px;resize:vertical}
.field select{appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);background-position:calc(100% - 22px) 50%,calc(100% - 16px) 50%;background-size:6px 6px;background-repeat:no-repeat}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(223,246,156,.25)}
.field.has-error input,.field.has-error textarea{border-color:#B3261E}
.field__error{font-size:12px;color:#B3261E}
.phone{display:flex;gap:8px}
.phone span{display:flex;align-items:center;padding:0 14px;border-radius:14px;border:1px solid var(--line);background:var(--cream);font-size:14px;font-weight:600;white-space:nowrap}
.form-note{font-size:12px;color:var(--muted)}
.form-success{padding:16px 18px;border-radius:14px;background:#EEF6EA;color:#2F5D1E;font-size:14px;line-height:1.5}
.form-fail{padding:16px 18px;border-radius:14px;background:#FBECEB;color:#B3261E;font-size:14px;line-height:1.5}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}

.ways__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.way{background:var(--cream);border-radius:24px;padding:32px;display:flex;flex-direction:column;gap:14px}
.way b{font-size:14px;color:var(--gold-deep)}
.way h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:24px}
.way p{font-size:14px;line-height:1.6;color:var(--muted)}

@media (max-width: 1100px){
  .contact__grid{grid-template-columns:1fr 1fr;gap:40px}
  .ways__grid{grid-template-columns:repeat(2,1fr)}
}
@media (max-width: 900px){
  .contact{padding:40px 0 64px}
  .contact__grid{grid-template-columns:1fr;gap:36px}
  .contact__left{gap:18px}
  .form-card{padding:24px;border-radius:22px}
  .form-row{grid-template-columns:1fr;gap:18px}
  .ways__grid{grid-template-columns:1fr}
  .way{padding:22px}
}
`;

export default function ContactPage() {
  const EMPTY = { firstName: "", lastName: "", email: "", phone: "", reason: "", message: "", website: "" };
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(""); // "", "api" or "mailto"
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState("");

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.email.trim()) er.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = "Please enter a valid email.";
    if (!form.message.trim()) er.message = "Message is required.";
    return er;
  };

  /* Old behaviour, used when no backend is configured */
  const openMailApp = () => {
    const name = `${form.firstName} ${form.lastName}`.trim() || "there";
    const subject = `Hello World - I am ${name}${form.reason ? ` (${form.reason})` : ""}`;
    const body = [
      form.message,
      "",
      `Name: ${name}`,
      `Email: ${form.email}`,
      form.phone ? `Phone: +91 ${form.phone}` : null,
      form.reason ? `Reason: ${form.reason}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent("mailto");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFailed("");
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setSending(true);
    try {
      const res = await fetch("/backend/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, phone: form.phone ? `+91 ${form.phone}` : "", source: "contact" }),
      });
      // No backend connected to this website: fall back to the email app
      if (res.status === 404) {
        openMailApp();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "Could not send your message.");
      }
      setForm(EMPTY);
      setSent("api");
    } catch (err) {
      setFailed(err.message === "Failed to fetch" ? "Could not reach the server." : err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="contact">
        <div className="container contact__grid">
          <div className="contact__left">
            <span className="eyebrow-pill" style={{ alignSelf: "flex-start" }}>Contact</span>
            <h1 className="contact__title">
              Let&apos;s build real
              <em>systems, together.</em>
            </h1>
            <p className="lead">Reach out for business, speaking engagements, collaborations or consulting. I read every message.</p>

            <div className="contact__details">
              <a className="contact__detail" href={`mailto:${EMAIL}`}>
                <small>EMAIL</small>
                <span>{EMAIL}</span>
              </a>
              <a className="contact__detail" href="https://www.linkedin.com/in/mayankagarwalgeek/" target="_blank" rel="noopener noreferrer">
                <small>LINKEDIN</small>
                <span>linkedin.com/in/mayankagarwalgeek</span>
              </a>
              <div className="contact__detail">
                <small>BASED IN</small>
                <span>Gurugram, India</span>
              </div>
            </div>
          </div>

          <form className="form-card" onSubmit={onSubmit} noValidate>
            <h2>Send a message</h2>

            <div className="form-row">
              <div className="field">
                <label htmlFor="firstName">First name</label>
                <input id="firstName" value={form.firstName} onChange={update("firstName")} placeholder="First name" autoComplete="given-name" />
              </div>
              <div className="field">
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" value={form.lastName} onChange={update("lastName")} placeholder="Last name" autoComplete="family-name" />
              </div>
            </div>

            <div className="form-row">
              <div className={`field${errors.email ? " has-error" : ""}`}>
                <label htmlFor="email">Email *</label>
                <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" autoComplete="email" />
                {errors.email ? <span className="field__error">{errors.email}</span> : null}
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <div className="phone">
                  <span>🇮🇳 +91</span>
                  <input id="phone" type="tel" value={form.phone} onChange={update("phone")} placeholder="98765 43210" autoComplete="tel-national" />
                </div>
              </div>
            </div>

            <div className="field">
              <label htmlFor="reason">Reason of contact</label>
              <select id="reason" value={form.reason} onChange={update("reason")}>
                <option value="">Choose one…</option>
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className={`field${errors.message ? " has-error" : ""}`}>
              <label htmlFor="message">Message *</label>
              <textarea id="message" value={form.message} onChange={update("message")} placeholder="Tell me what you’re building…" />
              {errors.message ? <span className="field__error">{errors.message}</span> : null}
            </div>

            {/* Honeypot: hidden from people, bots fill it and get ignored */}
            <div className="hp" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
            </div>

            {sent === "api" ? (
              <p className="form-success" role="status">
                Thank you! Your message has been sent — I&apos;ll get back to you soon.
              </p>
            ) : null}
            {sent === "mailto" ? (
              <p className="form-success" role="status">
                Thanks! Your email app should open with the message ready to send. If it didn&apos;t, write to <a href={`mailto:${EMAIL}`}><b>{EMAIL}</b></a>.
              </p>
            ) : null}
            {failed ? (
              <p className="form-fail" role="alert">
                {failed} Please try again, or email <a href={`mailto:${EMAIL}`}><b>{EMAIL}</b></a>.
              </p>
            ) : null}

            <button type="submit" className="btn btn--dark btn--block" disabled={sending}>
              {sending ? "Sending…" : "Submit message"}
            </button>
            <p className="form-note">By submitting you agree to the Privacy Policy.</p>
          </form>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Ways to work together</span>
            <h2 className="h2">How I can help.</h2>
          </div>
          <div className="ways__grid">
            {WAYS.map((w, i) => (
              <div className="way" key={w.title}>
                <b>0{i + 1}</b>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
