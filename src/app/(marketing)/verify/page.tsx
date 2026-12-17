import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { VerifyView } from "@/components/marketing-pages/VerifyView";

export const metadata: Metadata = { title: "Verify a certificate", description: "Enter the certificate ID to confirm who earned it and which lab group it is for." };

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
