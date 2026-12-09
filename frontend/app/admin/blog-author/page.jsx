"use client";

import ImageSlots from "../_components/ImageSlots";

const KEYS = ["authorAvatar"];
const LABELS = { authorAvatar: { title: "Author photo", where: "Shown next to “Mayank Agarwal” on every blog post and in the author card at the end." } };

export default function BlogAuthorPage() {
  return <ImageSlots title="Author photo" sub="Blog → the photo used on all blog posts." keys={KEYS} labels={LABELS} />;
}
