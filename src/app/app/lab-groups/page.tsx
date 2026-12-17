import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { LabGroupsView } from "@/components/browse/LabGroupsView";
import { StateSwitcher } from "@/components/dev/StateSwitcher";

export const metadata: Metadata = { title: "Lab groups" };

export default function LabGroupsPage() {
  return (
    <AppShell active="groups">
      <Suspense fallback={null}>
        <LabGroupsView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "L01 · Lab groups" },
          { value: "new-learner", label: "New learner (no groups)" },
          { value: "no-results", label: "Search · no results" },
        ]}
      />
    </AppShell>
  );
}
