/*
  Data from the backend (Express + MongoDB).
  Server-side only. If BACKEND_URL is not set, or the backend can't be reached,
  the site falls back to the built-in content in app/data/posts.js so nothing breaks.
*/
import { posts as localPosts } from "../data/posts";

export const API_URL = (process.env.BACKEND_URL || "").replace(/\/$/, "");

/* How often (seconds) pages re-check the backend for new content */
export const REVALIDATE = 30;

async function fetchJson(path, revalidate = REVALIDATE) {
  if (!API_URL) throw new Error("BACKEND_URL is not set");
  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate },
    signal: AbortSignal.timeout(5000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} failed with ${res.status}`);
  return res.json();
}

const normalize = (p) => ({
  ...p,
  tags: p.tags?.length ? p.tags : [p.tag],
  tone: p.tone || "#EADFCC",
  coverImage: p.coverImage || "",
  body: p.body || [],
});

export async function getPosts() {
  try {
    const data = await fetchJson("/api/posts");
    return (data?.posts || []).map(normalize);
  } catch {
    return localPosts.map(normalize);
  }
}

export async function getPost(slug) {
  try {
    const data = await fetchJson(`/api/posts/${encodeURIComponent(slug)}`);
    return data?.post ? normalize(data.post) : null;
  } catch {
    const p = localPosts.find((x) => x.slug === slug);
    return p ? normalize(p) : null;
  }
}

/* Image slots managed in Admin → Site images */
export async function getSiteImages() {
  try {
    const data = await fetchJson("/api/site");
    return data?.images || {};
  } catch {
    return {};
  }
}

/* Debates (re-checked every 15 s; the debate page also refreshes live counts in the browser) */
export async function getDebates() {
  try {
    const data = await fetchJson("/api/debates", 15);
    return data?.debates || [];
  } catch {
    return [];
  }
}

export async function getDebate(slug) {
  try {
    return await fetchJson(`/api/debates/${encodeURIComponent(slug)}`, 15); // { debate, people } or null
  } catch {
    return null;
  }
}
