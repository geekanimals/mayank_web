import { DebateParticipant } from "../models/DebateParticipant.js";
import { absUrl } from "./serialize.js";

/* How many joined, per side */
export async function debateCounts(debateId) {
  const rows = await DebateParticipant.aggregate([{ $match: { debate: debateId } }, { $group: { _id: "$side", n: { $sum: 1 } } }]);
  const c = { a: 0, b: 0, listen: 0 };
  for (const r of rows) c[r._id] = r.n;
  return { ...c, total: c.a + c.b + c.listen, speakers: c.a + c.b };
}

/* Counts for many debates at once (lists) */
export async function countsFor(ids) {
  const rows = await DebateParticipant.aggregate([
    { $match: { debate: { $in: ids } } },
    { $group: { _id: { d: "$debate", s: "$side" }, n: { $sum: 1 } } },
  ]);
  const map = new Map(ids.map((id) => [String(id), { a: 0, b: 0, listen: 0, total: 0 }]));
  for (const r of rows) {
    const c = map.get(String(r._id.d));
    if (!c) continue;
    c[r._id.s] = r.n;
    c.total += r.n;
  }
  return map;
}

/* What anyone may see. The meeting link is NEVER included here. */
export function publicDebate(d, counts) {
  const phase = d.phase();
  const seatsLeft = d.seatLimit ? Math.max(0, d.seatLimit - ((counts?.a || 0) + (counts?.b || 0))) : null;
  return {
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    topic: d.topic,
    sideA: d.sideA,
    sideB: d.sideB,
    linkedinUrl: d.linkedinUrl,
    linkedinEmbed: d.linkedinEmbed,
    startAt: d.startAt,
    durationMin: d.durationMin,
    platform: d.platform,
    phase,
    seatLimit: d.seatLimit,
    seatsLeft,
    counts: counts || { a: 0, b: 0, listen: 0, total: 0 },
    coverImage: absUrl(d.coverImage),
    highlights: (d.highlights || []).map((h) => ({ id: String(h._id), name: h.name, side: h.side, text: h.text, url: h.url })),
    screenshots: (d.screenshots || []).map((s) => ({ id: String(s._id), url: absUrl(s.url), caption: s.caption })),
    recordingUrl: phase === "completed" ? d.recordingUrl : "",
    summary: phase === "completed" ? d.summary : "",
  };
}

/* Shown on the debate page: first name + photo + side + opening point (the join form says so) */
export function publicPerson(p) {
  const u = p.user || {};
  const first = u.firstName || (u.name || "").split(" ")[0] || "Member";
  return { id: String(p._id), name: first, picture: u.picture || "", side: p.side, point: p.point, linkedinCommentUrl: p.linkedinCommentUrl, joinedAt: p.createdAt };
}

/* The meeting link shows on the page from 30 minutes before the start until the end */
export const LINK_EARLY_MIN = 30;
export function linkVisible(d, now = Date.now()) {
  const start = new Date(d.startAt).getTime();
  const end = start + (d.durationMin || 60) * 60 * 1000;
  return now >= start - LINK_EARLY_MIN * 60 * 1000 && now <= end;
}
