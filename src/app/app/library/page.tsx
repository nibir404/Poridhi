import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { LabGroupsView } from "@/components/browse/LabGroupsView";
import { StateSwitcher } from "@/components/dev/StateSwitcher";

export const metadata: Metadata = { title: "Lab library" };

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
