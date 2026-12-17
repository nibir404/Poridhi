import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { BillingScreen } from "@/components/profile/BillingScreen";

export const metadata: Metadata = pageMeta({ title: "Plan & billing", description: "Your plan, lab time, invoices and payment methods.", path: "/app/settings/billing", noindex: true });

export default function BillingPage() {
  return (
    <>
      <Suspense fallback={null}>
        <BillingScreen />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "active", label: "P05 · Plan & billing" },
          { value: "cancel", label: "Cancel plan · confirm" },
          { value: "cancelled", label: "Cancelled · ends Mar 4" },
        ]}
      />
    </>
  );
}
