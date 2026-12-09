import mongoose from "mongoose";

/*
  Site-wide image slots the admin can change.
  Each key is used by a specific place on the frontend.
*/
export const IMAGE_SLOTS = [
  { key: "authorAvatar", label: "Author photo", where: "Blog post byline + author card" },
  { key: "groupCover", label: "Group cover", where: "Groups page + group page header" },
  { key: "venture_geek", label: "Venture — Geek", where: "Ventures page card" },
  { key: "venture_sustainify", label: "Venture — Sustainify", where: "Ventures page card" },
  { key: "venture_gurugram", label: "Venture — Give Back to Gurugram", where: "Ventures page card" },
  { key: "venture_india2047", label: "Venture — India 2047", where: "Ventures page card" },
  { key: "venture_project100", label: "Venture — Project 100", where: "Ventures page card" },
  { key: "venture_orchard", label: "Venture — Global Peace Orchard", where: "Ventures page card" },
];

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site", unique: true },
    images: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

settingsSchema.statics.getSite = async function getSite() {
  let doc = await this.findOne({ key: "site" });
  if (!doc) doc = await this.create({ key: "site" });
  return doc;
};

export const Settings = mongoose.model("Settings", settingsSchema);
