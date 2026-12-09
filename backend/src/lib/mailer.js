import nodemailer from "nodemailer";
import { config, smtpReady } from "../config.js";
import { escapeHtml } from "./utils.js";

let transporter = null;

function getTransporter() {
  if (!smtpReady()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
}

export function mailStatus() {
  return {
    configured: smtpReady(),
    host: config.smtp.host || null,
    from: config.smtp.from || null,
    to: config.smtp.contactTo,
  };
}

const row = (label, value) =>
  value
    ? `<tr><td style="padding:8px 12px;color:#7A6A60;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:8px 12px;color:#1F1311;font-size:14px">${escapeHtml(value)}</td></tr>`
    : "";

/* Notification for a new contact form message. Returns { sent, error }. */
export async function sendContactEmail(msg) {
  const t = getTransporter();
  if (!t) return { sent: false, error: "SMTP is not configured" };

  const name = `${msg.firstName || ""} ${msg.lastName || ""}`.trim() || "Someone";
  const subject = `New message from ${name}${msg.reason ? ` — ${msg.reason}` : ""} | mayankagarwal.org`;
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#F6EFE4;padding:24px">
    <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #D9CBB5">
      <div style="background:#1F1311;color:#F6EFE4;padding:20px 24px">
        <div style="font-size:12px;letter-spacing:2px;color:#E8B44A;font-weight:bold">NEW CONTACT MESSAGE</div>
        <div style="font-size:20px;font-weight:bold;margin-top:6px">${escapeHtml(name)}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin:12px 0">
        ${row("Email", msg.email)}
        ${row("Phone", msg.phone)}
        ${row("Reason", msg.reason)}
      </table>
      <div style="padding:0 24px 24px">
        <div style="font-size:13px;color:#7A6A60;margin-bottom:8px">Message</div>
        <div style="white-space:pre-wrap;font-size:15px;line-height:1.6;color:#1F1311;background:#F6EFE4;border-radius:12px;padding:16px">${escapeHtml(msg.message)}</div>
      </div>
    </div>
  </div>`;
  const text = [
    `New message from ${name}`,
    `Email: ${msg.email}`,
    msg.phone ? `Phone: ${msg.phone}` : null,
    msg.reason ? `Reason: ${msg.reason}` : null,
    "",
    msg.message,
  ]
    .filter((l) => l !== null)
    .join("\n");

  try {
    await t.sendMail({
      from: config.smtp.from,
      to: config.smtp.contactTo,
      replyTo: msg.email,
      subject,
      text,
      html,
    });
    return { sent: true, error: "" };
  } catch (err) {
    console.error("✗ Contact email failed:", err.message);
    return { sent: false, error: err.message };
  }
}

/* Used by the admin "Send test email" button */
export async function sendTestEmail() {
  const t = getTransporter();
  if (!t) throw new Error("SMTP is not configured — fill the SMTP_* values in .env and restart");
  await t.verify();
  await t.sendMail({
    from: config.smtp.from,
    to: config.smtp.contactTo,
    subject: "Test email from mayankagarwal.org admin",
    text: "SMTP is working. New contact form messages will arrive at this address.",
  });
}
