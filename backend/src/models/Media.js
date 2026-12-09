import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, unique: true },
    originalName: { type: String, default: "" },
    url: { type: String, required: true },
    mime: { type: String, default: "" },
    size: { type: Number, default: 0 },
    alt: { type: String, default: "", maxlength: 200 },
  },
  { timestamps: true }
);

export const Media = mongoose.model("Media", mediaSchema);
