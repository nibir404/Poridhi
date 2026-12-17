import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { LeaderboardScreen } from "@/components/leaderboard/LeaderboardScreen";

export const metadata: Metadata = pageMeta({ title: "Leaderboard", description: "Your rank, coins and the weekly leaderboard.", path: "/app/leaderboard", noindex: true });

export default function LeaderboardPage() {
  return (
    <Suspense fallback={null}>
      <LeaderboardScreen />
    </Suspense>
  );
}
