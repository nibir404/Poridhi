import type { Metadata } from "next";
import { Suspense } from "react";
import { InterviewScreen } from "@/components/interview/InterviewScreen";

export const metadata: Metadata = { title: "AI interview · Design a URL shortener" };

export default function InterviewPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-window" />}>
      <InterviewScreen />
    </Suspense>
  );
}
