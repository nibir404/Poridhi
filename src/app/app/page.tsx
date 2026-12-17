import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";

export const metadata: Metadata = pageMeta({ title: "Home", description: "Your Poridhi dashboard: continue your lab, keep your streak and see what is next.", path: "/app", noindex: true });

export default function AppHomePage() {
  return (
    <Suspense fallback={null}>
      <HomeScreen />
    </Suspense>
  );
}
