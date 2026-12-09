"use client";

import { useParams } from "next/navigation";
import PostEditor from "../../_components/PostEditor";

export default function EditPostPage() {
  const { id } = useParams();
  return <PostEditor id={id} key={id} />;
}
