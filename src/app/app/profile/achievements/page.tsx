import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Achievements } from "@/components/profile/Achievements";

export const metadata: Metadata = pageMeta({ title: "Achievements", description: "Badges and certificates you have earned on Poridhi.", path: "/app/profile/achievements", noindex: true });

export default function AchievementsPage() {
  return <Achievements />;
}
