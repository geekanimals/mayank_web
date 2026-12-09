import mongoose from "mongoose";

/*
  Body is a list of blocks, the same shape the frontend renders:
  { type: "p" | "h" | "quote" | "image", text, url, caption }
*/
const blockSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["p", "h", "quote", "image"], default: "p" },
    text: { type: String, default: "" },
    url: { type: String, default: "" },
    caption: { type: String, default: "" },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    excerpt: { type: String, default: "", maxlength: 400 },
    tag: { type: String, default: "General", trim: true, maxlength: 40 },
    tags: { type: [String], default: [] },
    tone: { type: String, default: "#EADFCC" },
    coverImage: { type: String, default: "" },
    body: { type: [blockSchema], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    publishedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

/* ~200 words per minute, at least 1 min */
postSchema.virtual("readTime").get(function readTime() {
  const words = (this.body || [])
    .map((b) => `${b.text || ""} ${b.caption || ""}`)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
});

postSchema.set("toJSON", { virtuals: true });

export const Post = mongoose.model("Post", postSchema);
