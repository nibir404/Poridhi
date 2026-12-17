import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { TicketDetail } from "@/components/help/TicketDetail";
import { PageColumn } from "@/components/profile/primitives";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMeta({ title: `Ticket ${id}`, description: "A support ticket conversation with the Poridhi team.", path: `/app/help/tickets/${id}`, noindex: true });
}

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AppShell>
      <PageColumn>
        <Suspense fallback={null}>
          <TicketDetail id={id} />
        </Suspense>
      </PageColumn>
      <StateSwitcher
        states={[
          { value: "open", label: "T04 · Ticket detail" },
          { value: "solved", label: "T05 · Resolved" },
        ]}
      />
    </AppShell>
  );
}
