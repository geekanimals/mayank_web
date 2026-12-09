/*
  Turns whatever the admin pastes into LinkedIn's embed URL:
    - a post link        https://www.linkedin.com/posts/name_topic-activity-7400000000000000000-AbCd
    - a feed link        https://www.linkedin.com/feed/update/urn:li:activity:7400000000000000000/
    - an embed link      https://www.linkedin.com/embed/feed/update/urn:li:share:7400000000000000000
    - the full <iframe …> code from "Embed this post"
  Only public posts can be embedded (LinkedIn's rule).
*/
export function linkedinEmbedUrl(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  const src = s.match(/src=["']([^"']+)["']/i)?.[1] || s;
  let url;
  try {
    url = new URL(src);
  } catch {
    return "";
  }
  if (!/(^|\.)linkedin\.com$/i.test(url.hostname)) return "";
  const text = decodeURIComponent(url.pathname + url.search);
  const urn = text.match(/urn:li:(share|ugcPost|activity):(\d{10,25})/i);
  if (urn) return `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`;
  const activity = text.match(/activity-(\d{10,25})/i);
  if (activity) return `https://www.linkedin.com/embed/feed/update/urn:li:activity:${activity[1]}`;
  return "";
}

/* The normal (clickable) post link, from a pasted link or iframe code */
export function linkedinPostUrl(input) {
  const s = String(input || "").trim();
  const src = s.match(/src=["']([^"']+)["']/i)?.[1] || s;
  try {
    const u = new URL(src);
    if (!/(^|\.)linkedin\.com$/i.test(u.hostname)) return "";
    if (u.pathname.startsWith("/embed/")) return `https://www.linkedin.com${u.pathname.replace("/embed", "")}`;
    return `https://www.linkedin.com${u.pathname}`;
  } catch {
    return "";
  }
}

export const isLinkedinUrl = (v) => {
  try {
    const u = new URL(String(v || ""));
    return u.protocol === "https:" && /(^|\.)linkedin\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
};
