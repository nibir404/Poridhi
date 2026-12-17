import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LabWorkspace } from "@/components/workspace/lab/LabWorkspace";
import { getLab, labStates } from "@/data/lab";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lab = getLab(id);
  return { title: `${lab.title} · Lab`, description: `Hands-on lab workspace: ${lab.title} (${lab.course}).` };
}

export default async function LabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Suspense fallback={<div className="h-dvh bg-frame" />}>
        <LabWorkspace id={id} />
      </Suspense>
      <StateSwitcher states={labStates} />
    </>
  );
}
