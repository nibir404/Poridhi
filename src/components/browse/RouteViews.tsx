"use client";

import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { MilestoneCanvas } from "@/components/canvas/MilestoneCanvas";
import { ModuleCanvas } from "@/components/canvas/ModuleCanvas";
import { ContentsGrid } from "./ContentsGrid";
import { ModulesView } from "./ModulesView";

/** L02 · Modules (grid) ↔ L02.1 · Milestone canvas, switched by ?state= (or ?view=). */
export function GroupRoute({ group }: { group: string }) {
  const p = useSearchParams();
  const canvas = p.get("state") === "canvas" || p.get("view") === "canvas";
  if (canvas) return <MilestoneCanvas groupSlug={group} />;
  return (
    <AppShell active="groups">
      <ModulesView groupSlug={group} />
    </AppShell>
  );
}

/** L03 · Contents grid ↔ L03.01–L03.12 canvas states. */
export function ModuleRoute({ group, module }: { group: string; module: string }) {
  const p = useSearchParams();
  const state = p.get("state");
  const grid = (state === null && p.get("view") !== "canvas") || state === "grid" || p.get("view") === "grid";
  if (!grid) return <ModuleCanvas groupSlug={group} moduleSlug={module} />;
  return (
    <AppShell active="groups">
      <ContentsGrid groupSlug={group} moduleSlug={module} />
    </AppShell>
  );
}
