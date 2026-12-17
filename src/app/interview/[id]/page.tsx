import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { InterviewScreen } from "@/components/interview/InterviewScreen";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMeta({ title: "AI interview · Design a URL shortener", description: "A system design AI interview on a whiteboard with feedback after every question.", path: `/interview/${id}`, noindex: true });
}

export default function InterviewPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-window" />}>
      <InterviewScreen />
    </Suspense>
  );
}
