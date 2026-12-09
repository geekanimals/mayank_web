import { notFound } from "next/navigation";
import { getDebate } from "@/app/lib/api";
import DebateRoom from "./DebateRoom";

export const revalidate = 15;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getDebate(slug);
  if (!data?.debate) return { title: "Debate not found" };
  const d = data.debate;
  const description = (d.topic || `${d.sideA} vs ${d.sideB}`).slice(0, 160);
  return {
    title: `Debate: ${d.title}`,
    description,
    openGraph: { title: `Debate: ${d.title}`, description, type: "website", images: d.coverImage ? [d.coverImage] : undefined },
  };
}

export default async function DebatePage({ params }) {
  const { slug } = await params;
  const data = await getDebate(slug);
  if (!data?.debate) notFound();
  return <DebateRoom initial={data} />;
}
