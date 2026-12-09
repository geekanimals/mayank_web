/* Debates: browser helpers (joining needs the visitor's session cookie, sent automatically) */

async function call(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body ? { "Content-Type": "application/json", "x-user-request": "1" } : { "x-user-request": "1" },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error("We couldn't reach the server. Please try again."), { field: null });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error || "Something went wrong. Please try again."), { field: data?.field || null, status: res.status });
  return data;
}

const base = (slug) => `/backend/debates/${encodeURIComponent(slug)}`;

export const fetchDebate = (slug) => call("GET", base(slug)); // { debate, people }
export const fetchDebateMe = (slug) => call("GET", `${base(slug)}/me`);
export const joinDebate = (slug, body) => call("POST", `${base(slug)}/join`, body);
export const leaveDebate = (slug) => call("POST", `${base(slug)}/leave`, {});
export const fetchMyDebates = () => call("GET", "/backend/debates/mine");

/* All dates in India time */
export function fmtDebateDate(d, opts = {}) {
  if (!d) return "";
  return new Date(d).toLocaleString("en-IN", {
    weekday: opts.short ? undefined : "long",
    day: "numeric",
    month: opts.short ? "short" : "long",
    year: opts.short ? undefined : "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export const PHASE_LABEL = { upcoming: "Upcoming", live: "Live now", completed: "Completed", cancelled: "Cancelled" };
export const PLATFORM_LABEL = { meet: "Google Meet", zoom: "Zoom", other: "Online" };

/* "2 days 4 hrs" style countdown text */
export function countdown(to, now = Date.now()) {
  let s = Math.max(0, Math.floor((new Date(to).getTime() - now) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  if (d > 0) return `${d} day${d > 1 ? "s" : ""} ${h} hr${h !== 1 ? "s" : ""}`;
  if (h > 0) return `${h} hr${h !== 1 ? "s" : ""} ${m} min`;
  return `${m} min ${s} sec`;
}
