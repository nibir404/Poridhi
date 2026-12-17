import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { LabGroupsView } from "@/components/browse/LabGroupsView";
import { StateSwitcher } from "@/components/dev/StateSwitcher";

export const metadata: Metadata = pageMeta({ title: "Lab groups", description: "Your lab groups, milestones and progress.", path: "/app/lab-groups", noindex: true });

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
