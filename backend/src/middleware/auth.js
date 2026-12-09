import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

/* The same name is checked by the frontend middleware (frontend/middleware.js) */
export const COOKIE_NAME = "ma_admin";
const SESSION_HOURS = 12;

/* Constant-time compare so the login check can't be timed */
function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/* Admin credentials live only in .env (ADMIN_EMAIL / ADMIN_PASSWORD) */
export function checkCredentials(email, password) {
  if (typeof email !== "string" || typeof password !== "string") return false;
  const okEmail = safeEqual(email.trim().toLowerCase(), config.admin.email);
  const okPass = safeEqual(password, config.admin.password);
  return okEmail && okPass;
}

/*
  The session is tied to the current email + password: changing either in .env
  logs everyone out automatically.
*/
const credentialStamp = () =>
  crypto.createHmac("sha256", config.jwtSecret).update(`${config.admin.email}:${config.admin.password}`).digest("hex").slice(0, 24);

const cookieOptions = () => ({
  httpOnly: true, // not readable from JavaScript
  sameSite: "strict", // never sent by other websites
  secure: config.isProd, // HTTPS only in production
  path: "/",
});

export function setSession(res) {
  const token = jwt.sign({ sub: config.admin.email, v: credentialStamp() }, config.jwtSecret, {
    expiresIn: `${SESSION_HOURS}h`,
    algorithm: "HS256",
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_HOURS * 60 * 60 * 1000 });
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || typeof token !== "string") return null;
  try {
    const data = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    if (data.sub !== config.admin.email || data.v !== credentialStamp()) return null;
    return data;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: "Please log in" });
  req.admin = session;
  next();
}

/*
  CSRF protection for every request that changes data:
  - it must carry the custom header the admin panel adds (other sites can't add it without CORS)
  - if the browser sends an Origin, it must be one of FRONTEND_ORIGIN
*/
export function csrfGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-admin-request") !== "1") return res.status(403).json({ error: "Blocked request" });
  const origin = req.get("origin");
  if (origin && !config.frontendOrigins.includes(origin.replace(/\/$/, ""))) {
    return res.status(403).json({ error: "Blocked request (origin)" });
  }
  next();
}
