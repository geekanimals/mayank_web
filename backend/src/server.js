import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config, checkConfig, smtpReady } from "./config.js";
import { connectDB } from "./db.js";
import { UPLOAD_DIR } from "./paths.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin/index.js";
import authRoutes from "./routes/auth.js";
import debateRoutes from "./routes/debates.js";

/*
  API only. The admin panel lives in the Next.js frontend (/admin) and reaches
  this server through the frontend's own proxy (/backend/* → /api/*).
*/

const { errors, warnings } = checkConfig();
warnings.forEach((w) => console.warn(`! ${w}`));
if (errors.length) {
  console.error("✗ Backend can't start — fix these in backend/.env:\n  - " + errors.join("\n  - "));
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

/* Security headers for every response (JSON and uploaded images) */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  if (config.isProd) res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

/* Admin API: never cached, no CORS (only reachable same-origin through the frontend proxy) */
app.use(
  "/api/admin",
  (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  },
  adminRoutes
);

/* Visitor sign-in (Google). Same-origin only, through the website's /backend proxy */
app.use(
  "/api/auth",
  (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  },
  authRoutes
);

/* Debates: anyone can read; joining needs a signed-in visitor. Same-origin only */
app.use(
  "/api/debates",
  (req, res, next) => {
    res.setHeader("Cache-Control", req.method === "GET" ? "public, max-age=0, must-revalidate" : "no-store");
    next();
  },
  debateRoutes
);

/* Public API: the website may also call it directly from the browser */
const publicCors = cors({
  origin: (origin, cb) => cb(null, !origin || config.frontendOrigins.includes(origin.replace(/\/$/, ""))),
  methods: ["GET", "POST"],
});
app.use("/api", publicCors, publicRoutes);

/* Uploaded images */
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "30d",
    index: false,
    dotfiles: "deny",
    setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
  })
);

app.get("/", (req, res) => res.json({ ok: true, service: "mayankagarwal.org API" }));

/* 404 */
app.use((req, res) => res.status(404).json({ error: "Not found" }));

/* Errors */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large" });
  if (err.code === 11000) return res.status(409).json({ error: "This already exists" });
  const status = err.status || (err.name === "ValidationError" || err.name === "CastError" ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : err.message });
});

connectDB()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`✓ API running on ${config.publicUrl}/api`);
      console.log(`  Admin panel is in the frontend: ${config.frontendOrigins[0] || "http://localhost:3000"}/admin`);
      if (!smtpReady()) console.log("  ! SMTP not configured — contact messages are saved but no email is sent");
      if (!config.google.clientId || !config.google.clientSecret) {
        console.log("  ! Google sign-in not configured — set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env");
      }
      if (!config.linkedin.clientId || !config.linkedin.clientSecret) {
        console.log("  ! LinkedIn sign-in not configured — set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in backend/.env");
      }
    });
  })
  .catch((err) => {
    console.error(`✗ Could not connect to MongoDB at ${config.mongoUri}\n  ${err.message}\n  Is MongoDB running?`);
    process.exit(1);
  });
