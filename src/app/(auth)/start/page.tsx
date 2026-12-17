import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { StartView } from "@/components/marketing-pages/OnboardingViews";

export const metadata: Metadata = { title: "Where are you starting?" };

export default function StartPage() {
  return (
    <>
      <Suspense>
        <StartView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "selected", label: "Option selected" },
          { value: "empty", label: "Nothing selected" },
        ]}
      />
    </>
  );
}
