import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { LabGroupsView } from "@/components/browse/LabGroupsView";
import { StateSwitcher } from "@/components/dev/StateSwitcher";

export const metadata: Metadata = pageMeta({ title: "Lab library", description: "Every Poridhi lab group and module, ready to start.", path: "/app/library", noindex: true });

export default function LibraryPage() {
  return (
    <AppShell active="library">
      <Suspense fallback={null}>
        <LabGroupsView variant="library" />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "Library · all groups" },
          { value: "new-learner", label: "New learner (no groups)" },
          { value: "no-results", label: "Search · no results" },
        ]}
      />
    </AppShell>
  );
}
