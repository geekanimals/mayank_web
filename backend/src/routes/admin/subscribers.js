import { Router } from "express";
import mongoose from "mongoose";
import { Subscriber } from "../../models/Subscriber.js";
import { asyncHandler } from "../../lib/utils.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.json({ subscribers });
  })
);

router.get(
  "/export.csv",
  asyncHandler(async (req, res) => {
    const rows = await Subscriber.find().sort({ createdAt: -1 });
    const csv = ["Email,Subscribed on", ...rows.map((s) => `"${s.email.replace(/"/g, '""')}",${s.createdAt.toISOString()}`)].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="subscribers.csv"');
    res.send(csv);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: "Not found" });
    await Subscriber.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
