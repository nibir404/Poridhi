import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { BillingScreen } from "@/components/profile/BillingScreen";

export const metadata: Metadata = { title: "Plan & billing" };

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
