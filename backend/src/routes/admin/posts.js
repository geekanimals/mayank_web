import { Router } from "express";
import mongoose from "mongoose";
import { Post } from "../../models/Post.js";
import { asyncHandler, clean, slugify, escapeRegex } from "../../lib/utils.js";

const router = Router();

const TONES = ["#EADFCC", "#E3D3BA", "#D9C6A8"];

function readPost(body = {}) {
  const blocks = Array.isArray(body.body) ? body.body : [];
  return {
    title: clean(body.title, 200),
    slug: slugify(body.slug || body.title),
    excerpt: clean(body.excerpt, 400),
    tag: clean(body.tag, 40) || "General",
    tags: (Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(","))
      .map((t) => clean(t, 40))
      .filter(Boolean)
      .slice(0, 10),
    tone: /^#[0-9a-f]{6}$/i.test(body.tone || "") ? body.tone : TONES[0],
    coverImage: clean(body.coverImage, 500),
    status: body.status === "published" ? "published" : "draft",
    body: blocks
      .slice(0, 200)
      .map((b) => ({
        type: ["p", "h", "quote", "image"].includes(b?.type) ? b.type : "p",
        text: clean(b?.text, 10000),
        url: clean(b?.url, 500),
        caption: clean(b?.caption, 300),
      }))
      .filter((b) => (b.type === "image" ? b.url : b.text)),
  };
}

async function uniqueSlug(base, ignoreId) {
  let slug = base || `post-${Date.now()}`;
  let n = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Post.exists({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) slug = `${base}-${n++}`;
  return slug;
}

const validId = (id) => mongoose.isValidObjectId(id);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = {};
    if (["draft", "published"].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.q) filter.title = { $regex: escapeRegex(clean(req.query.q, 100)), $options: "i" };
    const posts = await Post.find(filter).select("-body").sort({ updatedAt: -1 });
    res.json({ posts });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Post not found" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json({ post });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = readPost(req.body);
    if (!data.title) return res.status(400).json({ error: "Title is required" });
    data.slug = await uniqueSlug(data.slug);
    /* An optional original publish date (used when importing old field notes); otherwise now */
    const given = req.body?.publishedAt ? new Date(req.body.publishedAt) : null;
    const validGiven = given && !Number.isNaN(given.getTime()) && given <= new Date() ? given : null;
    if (data.status === "published") data.publishedAt = validGiven || new Date();
    const post = await Post.create(data);
    res.status(201).json({ post });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Post not found" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    const data = readPost(req.body);
    if (!data.title) return res.status(400).json({ error: "Title is required" });
    data.slug = await uniqueSlug(data.slug, post._id);
    if (data.status === "published" && !post.publishedAt) data.publishedAt = new Date();
    post.set(data);
    await post.save();
    res.json({ post });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Post not found" });
    await Post.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
