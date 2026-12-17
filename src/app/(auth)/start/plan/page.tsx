import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { PlanView } from "@/components/marketing-pages/OnboardingViews";

export const metadata: Metadata = pageMeta({ title: "Plan and pay", description: "Choose Free or Hands-on and pay with bKash, Nagad, Rocket or card.", path: "/start/plan", noindex: true });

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
