import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { TicketsScreen } from "@/components/help/TicketsScreen";
import { PageColumn } from "@/components/profile/primitives";

export const metadata: Metadata = pageMeta({ title: "Help", description: "Get help with a lab: search answers, open a ticket or book a TA session.", path: "/app/help", noindex: true });

export default function HelpPage() {
  return (
    <AppShell>
      <PageColumn>
        <Suspense fallback={null}>
          <TicketsScreen />
        </Suspense>
      </PageColumn>
      <StateSwitcher
        states={[
          { value: "list", label: "T01 · Tickets" },
          { value: "new-ticket", label: "T02 · New ticket drawer" },
          { value: "created", label: "T03 · Ticket created" },
          { value: "empty", label: "T06 · Empty" },
        ]}
      />
    </AppShell>
  );
}
