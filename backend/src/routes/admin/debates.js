import { Router } from "express";
import mongoose from "mongoose";
import { Debate } from "../../models/Debate.js";
import { DebateParticipant } from "../../models/DebateParticipant.js";
import { asyncHandler, clean, slugify } from "../../lib/utils.js";
import { debateCounts, countsFor } from "../../lib/debates.js";
import { linkedinEmbedUrl, linkedinPostUrl, isLinkedinUrl } from "../../lib/linkedin.js";
import { syncDebateCalendar, connectionStatus } from "../../lib/googleCalendar.js";
import { absUrl } from "../../lib/serialize.js";

const router = Router();
const validId = (id) => mongoose.isValidObjectId(id);
const url = (v) => {
  const s = clean(v, 600);
  return /^https?:\/\//i.test(s) || s.startsWith("/uploads/") ? s : "";
};

async function uniqueSlug(base, ignoreId) {
  const root = base || `debate-${Date.now()}`;
  let slug = root;
  let n = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Debate.exists({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) slug = `${root}-${n++}`;
  return slug;
}

/* Turn the admin form into safe fields. Errors are returned per field. */
function readDebate(b = {}) {
  const errors = {};
  const title = clean(b.title, 200);
  if (!title) errors.title = "Give the debate a title.";

  const startAt = b.startAt ? new Date(b.startAt) : null; // the admin sends an ISO time with the India offset
  if (!startAt || Number.isNaN(startAt.getTime())) errors.startAt = "Pick the date and time.";

  const li = clean(b.linkedin, 3000);
  const linkedinEmbed = li ? linkedinEmbedUrl(li) : "";
  if (li && !linkedinEmbed && !isLinkedinUrl(linkedinPostUrl(li) || li)) errors.linkedin = "Paste a LinkedIn post link or its “Embed this post” code.";

  const durationMin = Math.min(600, Math.max(15, Number(b.durationMin) || 60));
  const seatLimit = Math.max(0, Math.floor(Number(b.seatLimit) || 0));
  const platform = ["meet", "zoom", "other"].includes(b.platform) ? b.platform : "meet";
  const autoMeet = platform === "meet" && b.autoMeet === true; // the admin panel pastes the link by hand
  const meetLink = url(b.meetLink);
  if (!autoMeet && b.meetLink && !meetLink) errors.meetLink = "The meeting link should start with https://";

  const highlights = (Array.isArray(b.highlights) ? b.highlights : [])
    .slice(0, 30)
    .map((h) => ({
      name: clean(h?.name, 120),
      side: ["a", "b", "neutral"].includes(h?.side) ? h.side : "neutral",
      text: clean(h?.text, 1500),
      url: isLinkedinUrl(h?.url) ? clean(h.url, 600) : "",
    }))
    .filter((h) => h.text);
  const screenshots = (Array.isArray(b.screenshots) ? b.screenshots : [])
    .slice(0, 30)
    .map((s) => ({ url: url(s?.url), caption: clean(s?.caption, 200) }))
    .filter((s) => s.url);

  return {
    errors,
    data: {
      title,
      slug: slugify(clean(b.slug, 140) || title),
      topic: clean(b.topic, 4000),
      sideA: clean(b.sideA, 60) || "For",
      sideB: clean(b.sideB, 60) || "Against",
      linkedinUrl: li ? linkedinPostUrl(li) || "" : "",
      linkedinEmbed,
      startAt,
      durationMin,
      platform,
      autoMeet,
      ...(autoMeet ? {} : { meetLink }),
      seatLimit,
      status: ["draft", "published", "cancelled"].includes(b.status) ? b.status : "draft",
      highlights,
      screenshots,
      coverImage: url(b.coverImage),
      recordingUrl: url(b.recordingUrl),
      summary: clean(b.summary, 6000),
    },
  };
}

const adminView = (d, counts) => ({
  ...d.toObject(),
  id: String(d._id),
  phase: d.phase(),
  counts: counts || { a: 0, b: 0, listen: 0, total: 0 },
  coverImageAbs: absUrl(d.coverImage),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const debates = await Debate.find().sort({ startAt: -1 }).limit(500);
    const counts = await countsFor(debates.map((d) => d._id));
    res.json({ debates: debates.map((d) => adminView(d, counts.get(String(d._id)))), calendar: await connectionStatus() });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Debate not found" });
    const d = await Debate.findById(req.params.id);
    if (!d) return res.status(404).json({ error: "Debate not found" });
    const [counts, participants] = await Promise.all([
      debateCounts(d._id),
      DebateParticipant.find({ debate: d._id }).sort({ createdAt: 1 }).populate("user", "name email picture firstName"),
    ]);
    res.json({
      debate: adminView(d, counts),
      participants: participants.map((p) => ({
        id: String(p._id),
        side: p.side,
        point: p.point,
        linkedinCommentUrl: p.linkedinCommentUrl,
        attended: p.attended,
        calendarAdded: p.calendarAdded,
        joinedAt: p.createdAt,
        user: p.user ? { id: String(p.user._id), name: p.user.name, email: p.user.email, picture: p.user.picture } : null,
      })),
      calendar: await connectionStatus(),
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { errors, data } = readDebate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: "Please check the form.", errors });
    data.slug = await uniqueSlug(data.slug);
    if (data.meetLink) data.meetLinkUpdatedAt = new Date();
    const d = await Debate.create(data);
    const calendar = d.status === "published" && d.autoMeet ? await syncDebateCalendar(d._id) : null;
    res.status(201).json({ debate: adminView(await Debate.findById(d._id)), calendar });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Debate not found" });
    const d = await Debate.findById(req.params.id);
    if (!d) return res.status(404).json({ error: "Debate not found" });
    const { errors, data } = readDebate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: "Please check the form.", errors });
    data.slug = await uniqueSlug(data.slug, d._id);
    if (!data.autoMeet && (data.meetLink || "") !== (d.meetLink || "")) data.meetLinkUpdatedAt = data.meetLink ? new Date() : undefined;
    d.set(data);
    await d.save();
    const calendar = d.autoMeet || d.calendarEventId ? await syncDebateCalendar(d._id) : null;
    res.json({ debate: adminView(await Debate.findById(d._id), await debateCounts(d._id)), calendar });
  })
);

/* Deleting tells the guests (the Calendar event is cancelled first) */
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Debate not found" });
    const d = await Debate.findById(req.params.id);
    if (!d) return res.json({ ok: true });
    if (d.calendarEventId) {
      d.status = "cancelled";
      await d.save();
      await syncDebateCalendar(d._id);
    }
    await DebateParticipant.deleteMany({ debate: d._id });
    await d.deleteOne();
    res.json({ ok: true });
  })
);

router.post(
  "/:id/sync-calendar",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Debate not found" });
    const result = await syncDebateCalendar(req.params.id);
    if (result?.error) return res.status(400).json({ error: result.error });
    res.json({ ok: true, result });
  })
);

/* ---------- participants ---------- */
router.patch(
  "/:id/participants/:pid",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id) || !validId(req.params.pid)) return res.status(404).json({ error: "Not found" });
    const p = await DebateParticipant.findOne({ _id: req.params.pid, debate: req.params.id });
    if (!p) return res.status(404).json({ error: "Not found" });
    if (typeof req.body?.attended === "boolean") p.attended = req.body.attended;
    if (["a", "b", "listen"].includes(req.body?.side)) p.side = req.body.side;
    await p.save();
    res.json({ ok: true });
  })
);

router.delete(
  "/:id/participants/:pid",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id) || !validId(req.params.pid)) return res.status(404).json({ error: "Not found" });
    const p = await DebateParticipant.findOneAndDelete({ _id: req.params.pid, debate: req.params.id });
    if (p) {
      const d = await Debate.findById(req.params.id);
      if (d?.calendarEventId) await syncDebateCalendar(d._id); // takes them off the invite
    }
    res.json({ ok: true });
  })
);

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

router.get(
  "/:id/participants.csv",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found" });
    const d = await Debate.findById(req.params.id);
    if (!d) return res.status(404).json({ error: "Not found" });
    const parts = await DebateParticipant.find({ debate: d._id }).sort({ createdAt: 1 }).populate("user", "name email");
    const sideName = { a: d.sideA, b: d.sideB, listen: "Listening" };
    const csv = [
      "Name,Email,Side,Opening point,LinkedIn comment,Joined,Attended,Calendar invite",
      ...parts.map((p) =>
        [p.user?.name, p.user?.email, sideName[p.side], p.point, p.linkedinCommentUrl, p.createdAt?.toISOString(), p.attended ? "Yes" : "No", p.calendarAdded ? "Yes" : "No"]
          .map(csvCell)
          .join(",")
      ),
    ].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="debate-${d.slug}-participants.csv"`);
    res.send(csv);
  })
);

export default router;
