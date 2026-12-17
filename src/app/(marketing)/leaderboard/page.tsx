import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LeaderboardView } from "@/components/marketing-pages/LeaderboardView";

export const metadata: Metadata = pageMeta({ title: "Leaderboard", description: "See who is leading on Poridhi. Coins come from finished labs, passed AI exams and completed AI interviews.", path: "/leaderboard" });

export default function LeaderboardPage() {
  return (
    <>
      <Suspense>
        <LeaderboardView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "signed-in", label: "Signed in" },
          { value: "signed-out", label: "Signed out" },
        ]}
      />
    </>
  );
}
