import { Router } from "express";
import { Settings, IMAGE_SLOTS } from "../../models/Settings.js";
import { absUrl } from "../../lib/serialize.js";
import { asyncHandler, clean } from "../../lib/utils.js";

const router = Router();

async function payload() {
  const site = await Settings.getSite();
  return {
    slots: IMAGE_SLOTS.map((s) => {
      const url = site.images.get(s.key) || "";
      return { ...s, url, absUrl: absUrl(url) };
    }),
  };
}

router.get("/", asyncHandler(async (req, res) => res.json(await payload())));

/* Body: { images: { authorAvatar: "/uploads/...", ... } } — empty string clears a slot */
router.put(
  "/",
  asyncHandler(async (req, res) => {
    const site = await Settings.getSite();
    const incoming = req.body?.images || {};
    for (const slot of IMAGE_SLOTS) {
      if (!(slot.key in incoming)) continue;
      const url = clean(incoming[slot.key], 500);
      if (url) site.images.set(slot.key, url);
      else site.images.delete(slot.key);
    }
    await site.save();
    res.json(await payload());
  })
);

export default router;
