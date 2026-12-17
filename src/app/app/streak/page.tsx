import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StreakScreen } from "@/components/streak/StreakScreen";

export const metadata: Metadata = pageMeta({ title: "Streak", description: "Your daily lab streak, calendar and freezes.", path: "/app/streak", noindex: true });

export default function StreakPage() {
  return (
    <Suspense fallback={null}>
      <StreakScreen />
    </Suspense>
  );
}
