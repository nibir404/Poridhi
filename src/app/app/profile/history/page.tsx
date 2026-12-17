import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LabHistory } from "@/components/profile/LabHistory";

export const metadata: Metadata = pageMeta({ title: "Lab history", description: "Every lab, exam and interview you have run.", path: "/app/profile/history", noindex: true });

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
