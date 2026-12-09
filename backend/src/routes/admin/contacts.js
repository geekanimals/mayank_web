import { Router } from "express";
import mongoose from "mongoose";
import { Contact } from "../../models/Contact.js";
import { asyncHandler, clean, escapeRegex } from "../../lib/utils.js";

const router = Router();
const validId = (id) => mongoose.isValidObjectId(id);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = {};
    if (["new", "read", "replied"].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.q) {
      const rx = { $regex: escapeRegex(clean(req.query.q, 100)), $options: "i" };
      filter.$or = [{ firstName: rx }, { lastName: rx }, { email: rx }, { message: rx }];
    }
    const contacts = await Contact.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ contacts });
  })
);

router.get(
  "/export.csv",
  asyncHandler(async (req, res) => {
    const rows = await Contact.find().sort({ createdAt: -1 });
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      ["Date", "First name", "Last name", "Email", "Phone", "Reason", "Message", "Status"].join(","),
      ...rows.map((c) => [c.createdAt.toISOString(), c.firstName, c.lastName, c.email, c.phone, c.reason, c.message, c.status].map(esc).join(",")),
    ].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="contact-messages.csv"');
    res.send(csv);
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Message not found" });
    const status = req.body?.status;
    if (!["new", "read", "replied"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    const contact = await Contact.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!contact) return res.status(404).json({ error: "Message not found" });
    res.json({ contact });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Message not found" });
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
