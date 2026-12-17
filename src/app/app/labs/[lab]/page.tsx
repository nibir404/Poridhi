import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { LabDetails } from "@/components/browse/LabDetails";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { getLabDetail } from "@/data/labgroups";

type Props = { params: Promise<{ lab: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab } = await params;
  return { title: getLabDetail(lab).title };
}

export default async function LabPage({ params }: Props) {
  const { lab } = await params;
  return (
    <AppShell active="groups">
      <Suspense fallback={null}>
        <LabDetails slug={lab} />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "ready", label: "L04 · Lab details" },
          { value: "running", label: "Machine running" },
          { value: "no-plan", label: "No plan" },
        ]}
      />
    </AppShell>
  );
}
