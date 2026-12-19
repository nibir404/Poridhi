import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LabWorkspace } from "@/components/workspace/lab/LabWorkspace";
import { labStates } from "@/data/lab";
import { findLab } from "@/data/labs";
import { poridhiGuides } from "@/data/labs/poridhi-guides";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lab = findLab(id);
  if (!lab) return pageMeta({ title: "Lab not found", description: "This lab does not exist.", path: `/lab/${id}`, noindex: true });
  return pageMeta({ title: `${lab.title} · Lab`, description: `Hands-on lab workspace on a real machine: ${lab.title} (${lab.course}).`, path: `/lab/${id}`, noindex: true });
}

export default async function LabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lab = findLab(id);
  if (!lab) notFound();
  return (
    <>
      <Suspense fallback={<div className="h-dvh bg-frame" />}>
        <LabWorkspace id={id} guide={lab.guide ? poridhiGuides[lab.id] : undefined} />
      </Suspense>
      <StateSwitcher states={labStates} />
    </>
  );
}
