import type { Metadata } from "next";
import { Suspense } from "react";
import { ExamSingleFlow } from "@/components/exam/ExamFlow";

export const metadata: Metadata = { title: "AI exam · Users and groups" };

export default function ExamPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <ExamSingleFlow />
    </Suspense>
  );
}
