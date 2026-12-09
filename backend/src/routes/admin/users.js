import { Router } from "express";
import mongoose from "mongoose";
import { User } from "../../models/User.js";
import { asyncHandler, clean, escapeRegex } from "../../lib/utils.js";

/* Website visitors who signed in with Google */
const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = clean(req.query.q, 100);
    const filter = q ? { $or: [{ name: new RegExp(escapeRegex(q), "i") }, { email: new RegExp(escapeRegex(q), "i") }] } : {};
    const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).limit(1000), User.countDocuments()]);
    res.json({ users: users.map((u) => u.toPublic()), total });
  })
);

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

router.get(
  "/export.csv",
  asyncHandler(async (req, res) => {
    const rows = await User.find().sort({ createdAt: -1 });
    const csv = [
      "Name,Email,First signed in with,Google,LinkedIn,Password set,Joined,Last login,Logins",
      ...rows.map((u) =>
        [u.name, u.email, u.provider, u.googleId ? "Yes" : "No", u.linkedinId ? "Yes" : "No", u.passwordSetAt ? "Yes" : "No", u.createdAt?.toISOString(), u.lastLoginAt?.toISOString() || "", u.loginCount].map(csvCell).join(",")
      ),
    ].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="users.csv"');
    res.send(csv);
  })
);

/* Removing a user also signs them out (their session no longer matches anyone) */
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: "Not found" });
    await User.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
