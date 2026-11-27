
"use client";

import { useParams } from "next/navigation";
import DiscussionRoom from "@/components/DiscussionRoom";

export default function StudentDiscussionPage() {
  const { id } = useParams<{ id: string }>();

  return <DiscussionRoom courseId={id} role="student" />;
}
