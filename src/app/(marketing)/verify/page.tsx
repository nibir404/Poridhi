import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { VerifyView } from "@/components/marketing-pages/VerifyView";

export const metadata: Metadata = pageMeta({ title: "Verify a certificate", description: "Enter a Poridhi certificate ID to confirm who earned it and which lab group, AI exam and AI interview it covers.", path: "/verify" });

export default function VerifyPage() {
  return (
    <>
      <Suspense>
        <VerifyView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "empty", label: "Empty" },
          { value: "checking", label: "Checking" },
          { value: "valid", label: "Verified" },
          { value: "not-found", label: "Not found" },
        ]}
      />
    </>
  );
}
