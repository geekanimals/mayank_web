"use client";

import ImageSlots from "../_components/ImageSlots";

const KEYS = ["venture_geek", "venture_sustainify", "venture_gurugram", "venture_india2047", "venture_project100", "venture_orchard"];

export default function VenturesImagesPage() {
  return <ImageSlots title="Ventures page" sub="Images on the venture cards (/ventures), in the same order as on the website." keys={KEYS} />;
}
