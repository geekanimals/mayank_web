import "dotenv/config";

const list = (v) =>
  String(v || "")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);

export const config = {
  port: Number(process.env.PORT) || 5001,
  publicUrl: (process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 5001}`).replace(/\/$/, ""),
  frontendOrigins: list(process.env.FRONTEND_ORIGIN || "http://localhost:3000"),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mayankweb",

  admin: {
    email: String(process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    password: String(process.env.ADMIN_PASSWORD || ""),
  },
  jwtSecret: process.env.JWT_SECRET || "",
  isProd: process.env.NODE_ENV === "production",

  /* "Continue with Google" — Google Cloud project "mayankagarwal-org", OAuth client "Website login" */
  google: {
    clientId: String(process.env.GOOGLE_CLIENT_ID || "").trim(),
    clientSecret: String(process.env.GOOGLE_CLIENT_SECRET || "").trim(),
  },

  /* "Continue with LinkedIn" — LinkedIn Developers app (product: Sign In with LinkedIn using OpenID Connect) */
  linkedin: {
    clientId: String(process.env.LINKEDIN_CLIENT_ID || "").trim(),
    clientSecret: String(process.env.LINKEDIN_CLIENT_SECRET || "").trim(),
  },

  /*
    Google Calendar / Meet for debates (creates the Meet link + sends invites to people who joined).
    All three are needed; the account is then connected once from Admin -> Settings.
    CALENDAR_CLIENT_ID / SECRET: an OAuth client in that Gmail account's own Google Cloud project.
    CALENDAR_ACCOUNT_EMAIL: the only Google account that may be connected.
  */
  calendar: {
    clientId: String(process.env.CALENDAR_CLIENT_ID || "").trim(),
    clientSecret: String(process.env.CALENDAR_CLIENT_SECRET || "").trim(),
    accountEmail: String(process.env.CALENDAR_ACCOUNT_EMAIL || "").trim().toLowerCase(),
  },

  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 465,
    secure: String(process.env.SMTP_SECURE || "true").toLowerCase() === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || process.env.SMTP_USER || "",
    contactTo: list(process.env.CONTACT_TO),
  },
};

const WEAK = ["change-this-password", "password", "admin", "admin123", "12345678", "123456789"];

/* Fail early with a clear message when required settings are missing or unsafe */
export function checkConfig() {
  const errors = [];
  const warnings = [];
  if (!config.admin.email) errors.push("ADMIN_EMAIL is not set");
  if (!config.admin.password) errors.push("ADMIN_PASSWORD is not set");
  if (!config.jwtSecret || config.jwtSecret.length < 32) errors.push("JWT_SECRET must be at least 32 characters");

  const weak = config.admin.password.length < 12 || WEAK.includes(config.admin.password.toLowerCase());
  if (config.admin.password && weak) {
    const msg = "ADMIN_PASSWORD is weak — use at least 12 characters and not the example value";
    if (config.isProd) errors.push(msg);
    else warnings.push(`${msg} (allowed only in development)`);
  }
  if (config.isProd && config.frontendOrigins.some((o) => o.startsWith("http://"))) {
    warnings.push("FRONTEND_ORIGIN uses http:// in production — use https://");
  }
  return { errors, warnings };
}

/* Example values from .env.example don't count as configured */
const isPlaceholder = (v) => /example\.(com|org)|your-smtp-password|you@/i.test(String(v || ""));

export const smtpReady = () =>
  Boolean(
    config.smtp.host &&
      config.smtp.user &&
      config.smtp.pass &&
      config.smtp.contactTo.length &&
      !isPlaceholder(config.smtp.host) &&
      !isPlaceholder(config.smtp.pass) &&
      !config.smtp.contactTo.some(isPlaceholder)
  );
