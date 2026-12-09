import crypto from "node:crypto";
import { Router } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { config } from "../config.js";
import { User } from "../models/User.js";
import { rateLimit } from "../middleware/rateLimit.js";
import {
  setUserSession,
  clearUserSession,
  readUserSessionInfo,
  isRecentSocial,
  userCsrfGuard,
} from "../middleware/userAuth.js";
import { hashPassword, verifyPassword, dummyVerify, passwordProblem } from "../lib/password.js";
import { asyncHandler, clean, EMAIL_RE } from "../lib/utils.js";
import { siteOrigin, b64url } from "../lib/site.js";

/*
  Visitor sign-in.
  1. First time: "Continue with Google" or "Continue with LinkedIn" (OAuth 2.0 / OpenID Connect).
  2. On their profile they can set a password.
  3. After that they can also log in with email + password (POST /password/login).

  Browser paths (through the website's /backend proxy):
    /backend/auth/<provider>           -> sends the visitor to Google / LinkedIn
    /backend/auth/<provider>/callback  -> they come back here, we create/update the user
  Every callback URL must be registered with the provider for every website domain:
    Google:   Cloud Console, project "mayankagarwal-org", OAuth client "Website login"
    LinkedIn: LinkedIn Developers app -> Auth -> Authorized redirect URLs
*/

const router = Router();
router.use(userCsrfGuard);

const PROVIDERS = {
  google: {
    label: "Google",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userinfoUrl: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    pkce: true,
    extra: { prompt: "select_account" },
    creds: () => config.google,
    idField: "googleId",
  },
  linkedin: {
    label: "LinkedIn",
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    userinfoUrl: "https://api.linkedin.com/v2/userinfo",
    scope: "openid profile email",
    pkce: false, // LinkedIn's web flow uses the client secret only
    extra: {},
    creds: () => config.linkedin,
    idField: "linkedinId",
  },
};

const ready = (p) => Boolean(p.creds().clientId && p.creds().clientSecret);
const FLOW_COOKIE = "ma_oauth";

const flowCookieBase = () => ({ httpOnly: true, sameSite: "lax", secure: config.isProd, path: "/" });
const clearFlow = (res) => res.clearCookie(FLOW_COOKIE, flowCookieBase());

/* Only send people back to a page on this website */
function safeNext(v) {
  const s = String(v || "");
  if (!s.startsWith("/") || s.startsWith("//") || s.startsWith("/\\") || s.startsWith("/backend")) return "/profile";
  return s.slice(0, 300);
}

const fail = (res, code, provider) => {
  clearFlow(res);
  return res.redirect(302, `/login?error=${encodeURIComponent(code)}${provider ? `&via=${provider}` : ""}`);
};

const startLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 40, message: "Too many sign-in attempts. Try again in a few minutes." });

/* The /:provider routes only handle "google" and "linkedin"; anything else (/me, /providers…) skips them */
const onlyProviders = (req, res, next) => (PROVIDERS[req.params.provider] ? next() : next("route"));

/*
  Find the account for this Google/LinkedIn identity:
  1. same provider id  -> that account
  2. same verified email (signed up with the other provider) -> link to that account
  3. otherwise a new account
*/
async function upsertUser(key, providerId, profile) {
  const p = PROVIDERS[key];
  let user = await User.findOne({ [p.idField]: providerId });
  if (!user) user = await User.findOne({ email: profile.email }).sort({ createdAt: 1 });
  if (!user) user = new User({ provider: key });
  user[p.idField] = providerId;
  user.email = profile.email;
  user.emailVerified = true;
  // Keep what we already have if this provider sends less
  for (const f of ["name", "firstName", "lastName", "picture", "locale"]) if (profile[f]) user[f] = profile[f];
  user.lastLoginAt = new Date();
  user.loginCount = (user.loginCount || 0) + 1;
  await user.save();
  return user;
}

/* Step 1: send the visitor to Google / LinkedIn */
router.get("/:provider", onlyProviders, startLimiter, (req, res) => {
  const key = req.params.provider;
  const p = PROVIDERS[key];
  if (!ready(p)) return fail(res, "not_configured", key);

  const state = b64url(crypto.randomBytes(24));
  const verifier = p.pkce ? b64url(crypto.randomBytes(32)) : "";
  const redirectUri = `${siteOrigin(req)}/backend/auth/${key}/callback`;

  // Signed + httpOnly: remembers this sign-in attempt for 10 minutes
  const flow = jwt.sign({ p: key, s: state, v: verifier, r: redirectUri, n: safeNext(req.query.next) }, config.jwtSecret, {
    expiresIn: "10m",
    algorithm: "HS256",
  });
  res.cookie(FLOW_COOKIE, flow, { ...flowCookieBase(), maxAge: 10 * 60 * 1000 });

  const params = new URLSearchParams({
    client_id: p.creds().clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: p.scope,
    state,
    ...p.extra,
  });
  if (p.pkce) {
    params.set("code_challenge", b64url(crypto.createHash("sha256").update(verifier).digest()));
    params.set("code_challenge_method", "S256");
  }
  res.redirect(302, `${p.authUrl}?${params}`);
});

/* Step 2: the provider sends the visitor back with a one-time code */
router.get(
  "/:provider/callback",
  onlyProviders,
  startLimiter,
  asyncHandler(async (req, res) => {
    const key = req.params.provider;
    const p = PROVIDERS[key];
    if (!ready(p)) return fail(res, "not_configured", key);
    if (req.query.error) {
      const cancelled = ["access_denied", "user_cancelled_login", "user_cancelled_authorize"].includes(String(req.query.error));
      return fail(res, cancelled ? "cancelled" : "provider", key);
    }

    let flow;
    try {
      flow = jwt.verify(String(req.cookies?.[FLOW_COOKIE] || ""), config.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      return fail(res, "expired", key);
    }
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const sameState = flow.p === key && state.length === flow.s.length && crypto.timingSafeEqual(Buffer.from(state), Buffer.from(flow.s));
    if (!code || !sameState) return fail(res, "state", key);

    // Exchange the code for an access token (server to server, with our client secret)
    let tokens;
    try {
      const body = new URLSearchParams({
        code,
        client_id: p.creds().clientId,
        client_secret: p.creds().clientSecret,
        redirect_uri: flow.r,
        grant_type: "authorization_code",
      });
      if (p.pkce) body.set("code_verifier", flow.v);
      const r = await fetch(p.tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      tokens = await r.json();
      if (!r.ok || !tokens.access_token) {
        console.warn(`! ${p.label} token exchange failed:`, tokens?.error || r.status, tokens?.error_description || "");
        return fail(res, "provider", key);
      }
    } catch (err) {
      console.warn(`! Could not reach ${p.label}:`, err.message);
      return fail(res, "network", key);
    }

    // Ask the provider who this is (OpenID Connect userinfo)
    let info;
    try {
      const r = await fetch(p.userinfoUrl, { headers: { Authorization: `Bearer ${tokens.access_token}` } });
      info = await r.json();
      if (!r.ok || !info.sub) return fail(res, "provider", key);
    } catch {
      return fail(res, "network", key);
    }
    const verified = info.email_verified === true || info.email_verified === "true";
    if (!info.email || !verified) return fail(res, "unverified", key);

    const user = await upsertUser(key, String(info.sub), {
      email: clean(info.email, 200).toLowerCase(),
      name: clean(info.name, 200),
      firstName: clean(info.given_name, 100),
      lastName: clean(info.family_name, 100),
      picture: /^https:\/\//.test(info.picture || "") ? clean(info.picture, 1000) : "",
      locale: clean(typeof info.locale === "string" ? info.locale : info.locale?.language, 20),
    });

    clearFlow(res);
    setUserSession(res, user._id, key);
    res.redirect(302, flow.n || "/profile");
  })
);

/* The signed-in user, or null (clears the cookie if the account was removed) */
async function currentUser(req, res, withHash = false) {
  const info = readUserSessionInfo(req);
  if (!info || !mongoose.isValidObjectId(info.id)) return { info: null, user: null };
  const user = await User.findById(info.id).select(withHash ? "+passwordHash" : "");
  if (!user) clearUserSession(res);
  return { info, user };
}

/* Who is signed in (used by the header and the profile page) */
router.get(
  "/me",
  asyncHandler(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const { info, user } = await currentUser(req, res);
    if (!user) return res.status(401).json({ error: "Not signed in" });
    res.json({
      user: {
        ...user.toPublic(),
        signedInWith: info.method,
        // true when the current password isn't needed to set a new one
        canSetPasswordDirectly: !user.passwordSetAt || isRecentSocial(info),
      },
    });
  })
);

/* ---------- Email + password (for people who already have an account) ---------- */

const passwordLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, message: "Too many login attempts. Try again in 15 minutes." });

/* After 5 wrong passwords for one email, that email is locked for 15 minutes (any IP) */
const failures = new Map();
const LOCK_AFTER = 5;
const LOCK_MS = 15 * 60 * 1000;
const isLocked = (email) => {
  const f = failures.get(email);
  if (!f) return false;
  if (f.until && f.until > Date.now()) return true;
  if (f.until && f.until <= Date.now()) failures.delete(email);
  return false;
};
const noteFailure = (email) => {
  const f = failures.get(email) || { count: 0, until: 0 };
  f.count += 1;
  if (f.count >= LOCK_AFTER) {
    f.until = Date.now() + LOCK_MS;
    f.count = 0;
  }
  failures.set(email, f);
};
setInterval(() => {
  const now = Date.now();
  for (const [k, f] of failures) if (f.until && f.until <= now) failures.delete(k);
}, LOCK_MS).unref();

const WRONG = "Wrong email or password. New here, or never set a password? Log in with Google or LinkedIn first, then set a password on your profile.";

router.post(
  "/password/login",
  passwordLimiter,
  asyncHandler(async (req, res) => {
    const email = clean(req.body?.email, 200).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!EMAIL_RE.test(email) || !password) return res.status(400).json({ error: "Enter your email and password." });
    if (password.length > 200) return res.status(400).json({ error: WRONG });
    if (isLocked(email)) {
      return res.status(429).json({ error: "Too many wrong passwords for this email. Try again in 15 minutes, or log in with Google or LinkedIn." });
    }

    const user = await User.findOne({ email, passwordSetAt: { $exists: true } })
      .sort({ lastLoginAt: -1 })
      .select("+passwordHash");
    const ok = user?.passwordHash ? await verifyPassword(password, user.passwordHash) : await dummyVerify(password);
    if (!ok) {
      noteFailure(email);
      await new Promise((r) => setTimeout(r, 400)); // slow down guessing
      return res.status(401).json({ error: WRONG });
    }

    failures.delete(email);
    user.lastLoginAt = new Date();
    user.loginCount += 1;
    await user.save();
    setUserSession(res, user._id, "password");
    res.json({ ok: true, user: user.toPublic() });
  })
);

/* Set a password (first time) or change it (needs the current one, unless just signed in with Google) */
router.post(
  "/password",
  passwordLimiter,
  asyncHandler(async (req, res) => {
    const { info, user } = await currentUser(req, res, true);
    if (!user) return res.status(401).json({ error: "Please log in again." });

    const next = typeof req.body?.password === "string" ? req.body.password : "";
    const current = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const problem = passwordProblem(next, user.email);
    if (problem) return res.status(400).json({ error: problem, field: "password" });

    if (user.passwordHash && !isRecentSocial(info)) {
      if (!current) return res.status(400).json({ error: "Enter your current password.", field: "currentPassword" });
      if (!(await verifyPassword(current, user.passwordHash))) {
        await new Promise((r) => setTimeout(r, 400));
        return res.status(400).json({ error: "Your current password is wrong.", field: "currentPassword" });
      }
    }

    const first = !user.passwordHash;
    user.passwordHash = await hashPassword(next);
    user.passwordSetAt = new Date();
    await user.save();
    res.json({ ok: true, first, user: user.toPublic() });
  })
);

/* Which sign-in buttons can work right now */
router.get("/providers", (req, res) => res.json({ google: ready(PROVIDERS.google), linkedin: ready(PROVIDERS.linkedin) }));

router.post("/logout", (req, res) => {
  clearUserSession(res);
  res.json({ ok: true });
});

export default router;
