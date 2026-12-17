import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LabWorkspace } from "@/components/workspace/lab/LabWorkspace";
import { getLab, labStates } from "@/data/lab";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lab = getLab(id);
  return pageMeta({ title: `${lab.title} · Lab`, description: `Hands-on lab workspace on a real machine: ${lab.title} (${lab.course}).`, path: `/lab/${id}`, noindex: true });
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
