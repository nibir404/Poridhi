import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { PlanView } from "@/components/marketing-pages/OnboardingViews";

export const metadata: Metadata = { title: "Plan and pay" };

export default function PlanPage() {
  return (
    <>
      <Suspense>
        <PlanView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "Choose method" },
          { value: "processing", label: "Processing" },
          { value: "failed", label: "Payment failed" },
          { value: "success", label: "Paid" },
        ]}
      />
    </>
  );
}
