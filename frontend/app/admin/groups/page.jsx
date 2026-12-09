"use client";

import ImageSlots from "../_components/ImageSlots";

const KEYS = ["groupCover"];

export default function GroupsImagesPage() {
  return <ImageSlots title="Groups page" sub="Cover image for the community group (/groups and the group page)." keys={KEYS} />;
}
