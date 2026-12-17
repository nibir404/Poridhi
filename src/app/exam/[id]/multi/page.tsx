import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { ExamMultiFlow } from "@/components/exam/ExamFlow";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMeta({ title: "AI exam · 3 steps", description: "A three-step AI exam on a real machine, checked step by step.", path: `/exam/${id}/multi`, noindex: true });
}

export default function ExamMultiPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <ExamMultiFlow />
    </Suspense>
  );
}
