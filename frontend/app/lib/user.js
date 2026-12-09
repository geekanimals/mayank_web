/*
  Signed-in website visitor (Google / LinkedIn sign-in, then optional email + password). The session is an httpOnly
  cookie set by the backend, so JavaScript never sees the token — it only
  asks /backend/auth/me who is signed in.
*/

/* provider = "google" | "linkedin" */
export function socialLoginHref(provider, next = "/profile") {
  const safe = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/profile";
  return `/backend/auth/${provider}?next=${encodeURIComponent(safe)}`;
}
export const googleLoginHref = (next) => socialLoginHref("google", next);

export const PROVIDER_LABEL = { google: "Google", linkedin: "LinkedIn", password: "email & password" };

/* Returns the user, or null when nobody is signed in (or the backend is off) */
export async function fetchMe() {
  try {
    const res = await fetch("/backend/auth/me", { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

export async function logout() {
  try {
    await fetch("/backend/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "x-user-request": "1" },
    });
  } catch {
    /* ignore: the page reload below shows the real state */
  }
  window.dispatchEvent(new Event("user:changed"));
}

async function post(url, body) {
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "x-user-request": "1" },
      body: JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("We couldn't reach the server. Please try again."), { field: null });
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = data?.error || (res.status === 404 ? "Login isn't available right now." : "Something went wrong. Please try again.");
    throw Object.assign(new Error(msg), { field: data?.field || null, status: res.status });
  }
  return data;
}

/* Existing users: email + password (only after they set a password on their profile) */
export async function loginWithPassword(email, password) {
  const data = await post("/backend/auth/password/login", { email, password });
  window.dispatchEvent(new Event("user:changed"));
  return data.user;
}

/* Set the first password, or change it (currentPassword needed unless just signed in with Google) */
export const savePassword = (password, currentPassword) => post("/backend/auth/password", { password, currentPassword });

/* Why sign-in failed (?error=...&via=google|linkedin on /login) */
const ERRORS = {
  cancelled: "Sign-in was cancelled. Try again whenever you're ready.",
  expired: "That sign-in took too long. Please try again.",
  state: "We couldn't verify that sign-in. Please try again.",
  unverified: "Your {p} email isn't verified yet, so we can't sign you in. Verify it with {p}, or use another way below.",
  network: "We couldn't reach {p}. Check your connection and try again.",
  not_configured: "{p} sign-in isn't set up on this website yet. Please use another way to log in.",
  provider: "{p} couldn't complete the sign-in. Please try again.",
};
export function loginErrorMessage(code, via) {
  const p = PROVIDER_LABEL[via] || "The sign-in service";
  return (ERRORS[code] || ERRORS.provider).replace(/\{p\}/g, p);
}
