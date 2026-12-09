import jwt from "jsonwebtoken";
import { config } from "../config.js";

/*
  Session for website visitors (Google sign-in). Completely separate from the
  admin session (ma_admin): different cookie, different token type, and an
  admin token is never accepted here (or the other way round).
*/
export const USER_COOKIE = "ma_user";
const SESSION_DAYS = 30;

const cookieOptions = () => ({
  httpOnly: true, // not readable from JavaScript
  sameSite: "lax", // needed: Google sends the visitor back with a normal link
  secure: config.isProd, // HTTPS only in production
  path: "/",
});

/* method = how this session started ("google", "linkedin" or "password") */
export function setUserSession(res, userId, method = "google") {
  const token = jwt.sign({ sub: String(userId), typ: "user", m: method }, config.jwtSecret, {
    expiresIn: `${SESSION_DAYS}d`,
    algorithm: "HS256",
  });
  res.cookie(USER_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function clearUserSession(res) {
  res.clearCookie(USER_COOKIE, cookieOptions());
}

/* Returns { id, method, startedAt } from a valid session cookie, or null */
export function readUserSessionInfo(req) {
  const token = req.cookies?.[USER_COOKIE];
  if (!token || typeof token !== "string") return null;
  try {
    const data = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    if (data.typ !== "user" || !data.sub) return null;
    return { id: data.sub, method: data.m || "google", startedAt: (data.iat || 0) * 1000 };
  } catch {
    return null;
  }
}

/* Returns the user id from a valid session cookie, or null */
export const readUserSession = (req) => readUserSessionInfo(req)?.id || null;

/*
  Someone who signed in with Google or LinkedIn in the last 15 minutes has just
  proven who they are, so they may set a new password without typing the old one
  (this is also the "forgot password" path).
*/
export const RECENT_SOCIAL_MS = 15 * 60 * 1000;
export const isRecentSocial = (info) =>
  Boolean(info && info.method !== "password" && Date.now() - info.startedAt < RECENT_SOCIAL_MS);

/*
  CSRF check for visitor requests that change something (only logout today):
  custom header + allowed Origin, same idea as the admin guard.
*/
export function userCsrfGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-user-request") !== "1") return res.status(403).json({ error: "Blocked request" });
  const origin = req.get("origin");
  if (origin && !config.frontendOrigins.includes(origin.replace(/\/$/, ""))) {
    return res.status(403).json({ error: "Blocked request (origin)" });
  }
  next();
}
