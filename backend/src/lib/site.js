import { config } from "../config.js";

/* Which of our website domains the visitor is on (must be one of FRONTEND_ORIGIN) */
export function siteOrigin(req) {
  const allowed = config.frontendOrigins;
  const candidates = [];
  const fwdHost = String(req.get("x-forwarded-host") || "").split(",")[0].trim();
  if (fwdHost) {
    const proto = String(req.get("x-forwarded-proto") || "").split(",")[0].trim() || (config.isProd ? "https" : "http");
    candidates.push(`${proto}://${fwdHost}`);
  }
  for (const h of [req.get("origin"), req.get("referer")]) {
    if (!h) continue;
    try {
      candidates.push(new URL(h).origin);
    } catch {
      /* ignore */
    }
  }
  return candidates.map((c) => c.replace(/\/$/, "")).find((c) => allowed.includes(c)) || allowed[0];
}

export const b64url = (buf) => buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
