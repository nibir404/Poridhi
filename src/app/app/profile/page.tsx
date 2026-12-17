import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Overview } from "@/components/profile/Overview";

export const metadata: Metadata = pageMeta({ title: "Profile", description: "Your Poridhi profile, progress and activity.", path: "/app/profile", noindex: true });

export default function ProfilePage() {
  return <Overview />;
}
