import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { SessionsScreen } from "@/components/help/SessionsScreen";
import { PageColumn } from "@/components/profile/primitives";

export const metadata: Metadata = pageMeta({ title: "TA sessions", description: "Book and manage one-to-one sessions with a Poridhi teaching assistant.", path: "/app/help/sessions", noindex: true });

export default function SessionsPage() {
  return (
    <AppShell>
      <PageColumn>
        <Suspense fallback={null}>
          <SessionsScreen />
        </Suspense>
      </PageColumn>
      <StateSwitcher
        states={[
          { value: "pick", label: "S01 · Pick a time" },
          { value: "confirm", label: "S02 · Confirm" },
          { value: "booked", label: "S03 · Booked" },
          { value: "upcoming", label: "S04 · Upcoming & past" },
        ]}
      />
    </AppShell>
  );
}
