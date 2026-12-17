import type { Metadata } from "next";
import { Suspense } from "react";
import { ExamMultiFlow } from "@/components/exam/ExamFlow";

export const metadata: Metadata = { title: "AI exam · 3 steps" };

export default function ExamMultiPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <ExamMultiFlow />
    </Suspense>
  );
}
