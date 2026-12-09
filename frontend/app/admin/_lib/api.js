/*
  Admin API client. Calls go to /backend/admin/* on this same website,
  which Next.js proxies to the Express backend (see next.config.mjs).
  The session is an httpOnly cookie, so JavaScript never sees the token.
*/
const BASE = "/backend/admin";

async function request(method, url, body, isForm) {
  const opts = {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "x-admin-request": "1" }, // required by the backend for every change (CSRF guard)
  };
  if (body !== undefined) {
    if (isForm) opts.body = body;
    else {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
  }

  let res;
  try {
    res = await fetch(`${BASE}${url}`, opts);
  } catch {
    throw new Error("Could not reach the server. Is the backend running?");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 404 && !data) throw new Error("Backend is not connected (check BACKEND_URL in .env.local).");
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    if (res.status === 401 && url !== "/login" && url !== "/me") window.dispatchEvent(new Event("admin:logout"));
    throw err;
  }
  return data;
}

export const api = {
  get: (u) => request("GET", u),
  post: (u, b) => request("POST", u, b ?? {}),
  put: (u, b) => request("PUT", u, b),
  patch: (u, b) => request("PATCH", u, b),
  del: (u) => request("DELETE", u),
  upload: (u, formData) => request("POST", u, formData, true),
};

export const csvUrl = (path) => `${BASE}${path}`;

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export const fmtSize = (b) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
