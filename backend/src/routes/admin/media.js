import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import mongoose from "mongoose";
import multer from "multer";
import { Media } from "../../models/Media.js";
import { Post } from "../../models/Post.js";
import { Settings } from "../../models/Settings.js";
import { UPLOAD_DIR } from "../../paths.js";
import { absUrl } from "../../lib/serialize.js";
import { asyncHandler, clean } from "../../lib/utils.js";

const router = Router();

/* SVG is left out on purpose: it can carry scripts */
const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif" };
const MAX_MB = 8;

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ALLOWED[file.mimetype]}`),
  }),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) cb(null, true);
    else cb(Object.assign(new Error("Only JPG, PNG, WEBP, GIF or AVIF images are allowed"), { status: 400 }));
  },
});

const withAbs = (m) => ({ ...m.toObject(), absUrl: absUrl(m.url) });

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const media = await Media.find().sort({ createdAt: -1 }).limit(500);
    res.json({ media: media.map(withAbs) });
  })
);

router.post(
  "/",
  (req, res, next) =>
    upload.array("files", 10)(req, res, (err) => {
      if (!err) return next();
      const msg = err.code === "LIMIT_FILE_SIZE" ? `Image is larger than ${MAX_MB} MB` : err.message;
      res.status(400).json({ error: msg });
    }),
  asyncHandler(async (req, res) => {
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ error: "Choose an image to upload" });
    const docs = await Media.insertMany(
      files.map((f) => ({
        filename: f.filename,
        originalName: clean(f.originalname, 200),
        url: `/uploads/${f.filename}`,
        mime: f.mimetype,
        size: f.size,
        alt: clean(req.body?.alt, 200),
      }))
    );
    res.status(201).json({ media: docs.map(withAbs) });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: "Image not found" });
    const m = await Media.findByIdAndUpdate(req.params.id, { alt: clean(req.body?.alt, 200) }, { new: true });
    if (!m) return res.status(404).json({ error: "Image not found" });
    res.json({ media: withAbs(m) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: "Image not found" });
    const m = await Media.findById(req.params.id);
    if (!m) return res.status(404).json({ error: "Image not found" });

    // Don't break the site: refuse if the image is still used somewhere
    const [inPost, site] = await Promise.all([
      Post.findOne({ $or: [{ coverImage: m.url }, { "body.url": m.url }] }).select("title"),
      Settings.getSite(),
    ]);
    const slot = [...site.images.entries()].find(([, v]) => v === m.url);
    if (inPost) return res.status(409).json({ error: `This image is used in the post “${inPost.title}”. Remove it there first.` });
    if (slot) return res.status(409).json({ error: `This image is used in Site images (${slot[0]}). Change it there first.` });

    await fs.unlink(path.join(UPLOAD_DIR, path.basename(m.filename))).catch(() => {});
    await m.deleteOne();
    res.json({ ok: true });
  })
);

export default router;
