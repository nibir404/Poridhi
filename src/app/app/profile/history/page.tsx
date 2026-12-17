import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LabHistory } from "@/components/profile/LabHistory";

export const metadata: Metadata = { title: "Lab history" };

export default function LabHistoryPage() {
  return (
    <>
      <Suspense fallback={null}>
        <LabHistory />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "P04 · Lab history" },
          { value: "empty", label: "Empty · no labs yet" },
        ]}
      />
    </>
  );
}
