import { Router } from "express";
import { Post } from "../models/Post.js";
import { Contact } from "../models/Contact.js";
import { Subscriber } from "../models/Subscriber.js";
import { Settings, IMAGE_SLOTS } from "../models/Settings.js";
import { sendContactEmail } from "../lib/mailer.js";
import { publicPost, absUrl } from "../lib/serialize.js";
import { asyncHandler, clean, clientIp, EMAIL_RE } from "../lib/utils.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

router.get("/health", (req, res) => res.json({ ok: true }));

/* ---------- Blog ---------- */
router.get(
  "/posts",
  asyncHandler(async (req, res) => {
    const filter = { status: "published" };
    if (req.query.tag && req.query.tag !== "All") filter.tag = clean(req.query.tag, 40);
    const posts = await Post.find(filter).sort({ publishedAt: -1, createdAt: -1 }).limit(100);
    const allTags = await Post.distinct("tag", { status: "published" });
    res.json({ posts: posts.map((p) => publicPost(p, { withBody: false })), tags: allTags.sort() });
  })
);

router.get(
  "/posts/:slug",
  asyncHandler(async (req, res) => {
    const post = await Post.findOne({ slug: clean(req.params.slug, 140).toLowerCase(), status: "published" });
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json({ post: publicPost(post) });
  })
);

/* ---------- Site images ---------- */
router.get(
  "/site",
  asyncHandler(async (req, res) => {
    const site = await Settings.getSite();
    const images = {};
    for (const slot of IMAGE_SLOTS) images[slot.key] = absUrl(site.images.get(slot.key) || "");
    res.json({ images });
  })
);

/* ---------- Contact form ---------- */
const contactLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5, message: "Too many messages. Please try again in a few minutes." });

router.post(
  "/contact",
  contactLimiter,
  asyncHandler(async (req, res) => {
    const b = req.body || {};

    // Honeypot: real visitors never fill this hidden field
    if (clean(b.website)) return res.json({ ok: true });

    const data = {
      firstName: clean(b.firstName, 80),
      lastName: clean(b.lastName, 80),
      email: clean(b.email, 200).toLowerCase(),
      phone: clean(b.phone, 40),
      reason: clean(b.reason, 60),
      message: clean(b.message, 5000),
      source: clean(b.source, 40) || "contact",
    };

    const errors = {};
    if (!data.email) errors.email = "Email is required.";
    else if (!EMAIL_RE.test(data.email)) errors.email = "Please enter a valid email.";
    if (!data.message) errors.message = "Message is required.";
    if (Object.keys(errors).length) return res.status(400).json({ error: "Please check the form.", errors });

    const doc = await Contact.create({ ...data, ip: clientIp(req), userAgent: clean(req.headers["user-agent"], 300) });

    const mail = await sendContactEmail(doc);
    doc.emailSent = mail.sent;
    doc.emailError = mail.error;
    await doc.save();

    res.status(201).json({ ok: true });
  })
);

/* ---------- Newsletter ---------- */
const subscribeLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 10 });

router.post(
  "/subscribe",
  subscribeLimiter,
  asyncHandler(async (req, res) => {
    const email = clean(req.body?.email, 200).toLowerCase();
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Please enter a valid email." });
    await Subscriber.updateOne({ email }, { $setOnInsert: { email, source: clean(req.body?.source, 40) || "blog" } }, { upsert: true });
    res.status(201).json({ ok: true });
  })
);

export default router;
