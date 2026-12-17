import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LeaderboardView } from "@/components/marketing-pages/LeaderboardView";

export const metadata: Metadata = { title: "Leaderboard", description: "Coins come from finished labs, passed exams and completed interviews." };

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
