import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { StartView } from "@/components/marketing-pages/OnboardingViews";

export const metadata: Metadata = pageMeta({ title: "Where are you starting?", description: "Tell us your goal and level and Poridhi suggests the lab group to start with.", path: "/start", noindex: true });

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
