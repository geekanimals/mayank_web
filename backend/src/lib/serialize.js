import { config } from "../config.js";
import { shortDate } from "./utils.js";

/* Turn "/uploads/x.jpg" into a full URL the frontend can load */
export const absUrl = (u) => {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  return `${config.publicUrl}${u.startsWith("/") ? "" : "/"}${u}`;
};

/* Shape used by the public website (matches frontend/app/data/posts.js) */
export function publicPost(p, { withBody = true } = {}) {
  const out = {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    tag: p.tag,
    tags: p.tags?.length ? p.tags : [p.tag],
    tone: p.tone,
    coverImage: absUrl(p.coverImage),
    date: shortDate(p.publishedAt || p.createdAt),
    publishedAt: p.publishedAt,
    readTime: p.readTime,
  };
  if (withBody) {
    out.body = (p.body || []).map((b) => {
      const block = { type: b.type, text: b.text || "" };
      if (b.type === "image") {
        block.url = absUrl(b.url);
        block.caption = b.caption || "";
      }
      return block;
    });
  }
  return out;
}
