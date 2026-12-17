import type { Metadata } from "next";
import { Suspense } from "react";
import { StreakScreen } from "@/components/streak/StreakScreen";

export const metadata: Metadata = { title: "Streak" };

export default function StreakPage() {
  return (
    <Suspense fallback={null}>
      <StreakScreen />
    </Suspense>
  );
}
