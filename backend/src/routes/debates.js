import { Router } from "express";
import mongoose from "mongoose";
import { Debate } from "../models/Debate.js";
import { DebateParticipant } from "../models/DebateParticipant.js";
import { User } from "../models/User.js";
import { readUserSession, userCsrfGuard } from "../middleware/userAuth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { asyncHandler, clean } from "../lib/utils.js";
import { publicDebate, publicPerson, debateCounts, countsFor, linkVisible, LINK_EARLY_MIN } from "../lib/debates.js";
import { isLinkedinUrl } from "../lib/linkedin.js";
import { syncDebateCalendar } from "../lib/googleCalendar.js";

/*
  Debates on the website.
  Anyone can see a published debate. Only signed-in users can join it.
  The meeting link is only ever sent to people who joined (and Google Calendar invites them).
*/
const router = Router();
router.use(userCsrfGuard);

const findPublished = (slug) => Debate.findOne({ slug: clean(slug, 140).toLowerCase(), status: { $in: ["published", "cancelled"] } });

async function signedInUser(req) {
  const id = readUserSession(req);
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return User.findById(id);
}

/* All debates: live and upcoming first, then past */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const debates = await Debate.find({ status: { $in: ["published", "cancelled"] } }).sort({ startAt: -1 }).limit(200);
    const counts = await countsFor(debates.map((d) => d._id));
    const list = debates.map((d) => publicDebate(d, counts.get(String(d._id))));
    const order = { live: 0, upcoming: 1, completed: 2, cancelled: 3 };
    list.sort((x, y) => order[x.phase] - order[y.phase] || (x.phase === "upcoming" ? new Date(x.startAt) - new Date(y.startAt) : new Date(y.startAt) - new Date(x.startAt)));
    res.json({ debates: list });
  })
);

/* Debates the signed-in user joined (profile page) */
router.get(
  "/mine",
  asyncHandler(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const user = await signedInUser(req);
    if (!user) return res.status(401).json({ error: "Please log in." });
    const parts = await DebateParticipant.find({ user: user._id }).populate("debate").sort({ createdAt: -1 });
    const debates = parts
      .filter((p) => p.debate && p.debate.status !== "draft")
      .map((p) => ({ ...publicDebate(p.debate), mySide: p.side, joinedAt: p.createdAt }));
    res.json({ debates });
  })
);

/* One debate + who joined (first name, photo, side, opening point) */
router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const d = await findPublished(req.params.slug);
    if (!d) return res.status(404).json({ error: "Debate not found" });
    const [counts, people] = await Promise.all([
      debateCounts(d._id),
      DebateParticipant.find({ debate: d._id }).sort({ createdAt: 1 }).limit(300).populate("user", "name firstName picture"),
    ]);
    res.json({ debate: publicDebate(d, counts), people: people.map(publicPerson) });
  })
);

/* Am I in this debate? (+ the meeting link when it's time) */
router.get(
  "/:slug/me",
  asyncHandler(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const d = await findPublished(req.params.slug);
    if (!d) return res.status(404).json({ error: "Debate not found" });
    const user = await signedInUser(req);
    if (!user) return res.json({ signedIn: false, joined: false });
    const p = await DebateParticipant.findOne({ debate: d._id, user: user._id });
    if (!p) return res.json({ signedIn: true, joined: false });
    const showLink = d.status === "published" && linkVisible(d) && Boolean(d.meetLink);
    res.json({
      signedIn: true,
      joined: true,
      side: p.side,
      point: p.point,
      linkedinCommentUrl: p.linkedinCommentUrl,
      calendarInvited: p.calendarAdded && Boolean(d.calendarEventId),
      email: user.email,
      meetLink: showLink ? d.meetLink : "",
      linkOpensAt: new Date(new Date(d.startAt).getTime() - LINK_EARLY_MIN * 60 * 1000),
      hasLink: Boolean(d.meetLink),
    });
  })
);

const joinLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 30, message: "Too many requests. Please try again in a few minutes." });

/* Join (or change side / point) — signed-in users only */
router.post(
  "/:slug/join",
  joinLimiter,
  asyncHandler(async (req, res) => {
    const user = await signedInUser(req);
    if (!user) return res.status(401).json({ error: "Please log in to join this debate." });
    const d = await findPublished(req.params.slug);
    if (!d || d.status !== "published") return res.status(404).json({ error: "This debate isn't open." });
    const phase = d.phase();
    if (phase === "completed") return res.status(400).json({ error: "This debate has already finished." });

    const side = ["a", "b", "listen"].includes(req.body?.side) ? req.body.side : "";
    if (!side) return res.status(400).json({ error: "Choose a side.", field: "side" });
    const point = clean(req.body?.point, 1500);
    const commentUrl = clean(req.body?.linkedinCommentUrl, 600);
    if (commentUrl && !isLinkedinUrl(commentUrl)) {
      return res.status(400).json({ error: "That doesn't look like a LinkedIn link (it should start with https://www.linkedin.com/).", field: "linkedinCommentUrl" });
    }

    // Speaker seats (both sides together). Listeners are never limited.
    const existing = await DebateParticipant.findOne({ debate: d._id, user: user._id });
    if (d.seatLimit && side !== "listen" && (!existing || existing.side === "listen")) {
      const speakers = await DebateParticipant.countDocuments({ debate: d._id, side: { $in: ["a", "b"] } });
      if (speakers >= d.seatLimit) {
        return res.status(409).json({ error: "All speaker seats are taken. You can still join as a listener.", field: "side" });
      }
    }

    const isNew = !existing;
    await DebateParticipant.findOneAndUpdate(
      { debate: d._id, user: user._id },
      { $set: { side, point, linkedinCommentUrl: commentUrl } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // New guest -> add to the Google Calendar event (Google sends the invite)
    let calendar = null;
    if (isNew && d.autoMeet) calendar = await syncDebateCalendar(d._id);
    res.status(isNew ? 201 : 200).json({ ok: true, joined: true, isNew, calendar: calendar ? { ok: Boolean(calendar.ok), invited: Boolean(calendar.ok) } : null });
  })
);

/* Leave */
router.post(
  "/:slug/leave",
  joinLimiter,
  asyncHandler(async (req, res) => {
    const user = await signedInUser(req);
    if (!user) return res.status(401).json({ error: "Please log in." });
    const d = await findPublished(req.params.slug);
    if (!d) return res.status(404).json({ error: "Debate not found" });
    const removed = await DebateParticipant.findOneAndDelete({ debate: d._id, user: user._id });
    if (removed && d.autoMeet && d.calendarEventId) await syncDebateCalendar(d._id);
    res.json({ ok: true, joined: false });
  })
);

export default router;
