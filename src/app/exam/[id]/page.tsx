import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { ExamSingleFlow } from "@/components/exam/ExamFlow";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMeta({ title: "AI exam · Users and groups", description: "An AI exam on a real Linux machine: build it, check it, explain it.", path: `/exam/${id}`, noindex: true });
}

export default function ExamPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <ExamSingleFlow />
    </Suspense>
  );
}
