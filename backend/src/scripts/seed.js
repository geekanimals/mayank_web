/*
  Copies the 3 existing Field Notes posts into MongoDB (only if they don't exist yet).
  Run once:  npm run seed
*/
import mongoose from "mongoose";
import { connectDB } from "../db.js";
import { Post } from "../models/Post.js";
import { Settings } from "../models/Settings.js";

const POSTS = [
  {
    slug: "building-impact-at-scale-why-india-needs-more-purpose-driven-leaders-today",
    title: "Building Impact at Scale: Why India Needs More Purpose-Driven Leaders Today",
    excerpt: "Cities are expanding and industries are scaling — and so are the problems. Why execution-first, purpose-driven leadership is the missing piece.",
    tag: "Leadership",
    tags: ["Leadership", "ESG", "India"],
    tone: "#EADFCC",
    publishedAt: new Date("2026-04-01T10:00:00+05:30"),
    body: [
      { type: "p", text: "India’s cities and industries are growing fast — and so are challenges like waste, water stress and weak community engagement. Real change needs people who are willing to take responsibility and act at scale." },
      { type: "h", text: "The real gap is execution" },
      { type: "p", text: "Awareness around ESG and social impact is higher than ever, but very few initiatives turn into measurable outcomes. Structured platforms, community models and strategic partnerships help move from intent to action." },
      { type: "quote", text: "Change is not driven by ideas alone, but by execution." },
      { type: "h", text: "Giving back, rebuilt as a system" },
      { type: "p", text: "Giving back is no longer a one-time cheque. It is about building systems — sustainability projects, community programmes and scalable CSR — where impact is part of the model, not an afterthought." },
      { type: "p", text: "Technology helps track impact and scale faster, but it only works with clear intent, vision and consistent execution. The future belongs to leaders who think beyond profit and focus on purpose." },
    ],
  },
  {
    slug: "the-new-age-founder-building-businesses-with-purpose-not-just-profit",
    title: "The New Age Founder: Building Businesses with Purpose, Not Just Profit",
    excerpt: "Success is no longer just revenue and valuation. A new generation of founders is putting long-term impact at the centre.",
    tag: "Founders",
    tags: ["Founders", "Purpose"],
    tone: "#E3D3BA",
    publishedAt: new Date("2026-03-20T10:00:00+05:30"),
    body: [
      { type: "p", text: "Entrepreneurship is changing. Success is no longer measured only by revenue, valuation or scale — a new generation of founders is building with purpose and long-term impact in mind." },
      { type: "h", text: "Beyond the hustle" },
      { type: "p", text: "Startup culture used to mean long hours and growth at any cost. Today’s founders are learning that sustainable companies are built on clarity, values and teams that last." },
      { type: "quote", text: "Build for impact, and profit follows with meaning." },
    ],
  },
  {
    slug: "the-shift-from-hustle-culture-to-intentional-growth",
    title: "The Shift from Hustle Culture to Intentional Growth",
    excerpt: "Modern founders are trading relentless hustle for clarity, purpose and a long-term vision.",
    tag: "Growth",
    tags: ["Growth", "Founders"],
    tone: "#D9C6A8",
    publishedAt: new Date("2026-03-18T10:00:00+05:30"),
    body: [
      { type: "p", text: "Hustle culture has long defined entrepreneurship — constant pressure and a relentless chase for growth. A quieter, more sustainable approach is taking its place: intentional growth." },
      { type: "h", text: "What intentional growth means" },
      { type: "p", text: "It focuses on clarity, purpose and long-term vision. Instead of rapid expansion at any cost, founders prioritise meaningful progress — for their teams, their customers and the world around them." },
    ],
  },
];

try {
  await connectDB();
  let added = 0;
  for (const p of POSTS) {
    // eslint-disable-next-line no-await-in-loop
    const exists = await Post.exists({ slug: p.slug });
    if (exists) continue;
    // eslint-disable-next-line no-await-in-loop
    await Post.create({ ...p, status: "published" });
    added += 1;
  }
  await Settings.getSite();
  console.log(`✓ Seed done — ${added} post(s) added, ${POSTS.length - added} already existed`);
} catch (err) {
  console.error("✗ Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
