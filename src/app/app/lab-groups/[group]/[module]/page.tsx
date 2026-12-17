import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { ModuleRoute } from "@/components/browse/RouteViews";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { CANVAS_STATE_LABELS, getModule } from "@/data/labgroups";

type Props = { params: Promise<{ group: string; module: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group, module } = await params;
  const m = getModule(module);
  return pageMeta({ title: m.name, description: `Labs, AI exam and AI interview in the ${m.name} module.`, path: `/app/lab-groups/${group}/${module}`, noindex: true });
}

export default async function ModulePage({ params }: Props) {
  const { group, module } = await params;
  return (
    <>
      <Suspense fallback={null}>
        <ModuleRoute group={group} module={module} />
      </Suspense>
      <StateSwitcher states={[{ value: "grid", label: "L03 · Contents · Grid" }, ...CANVAS_STATE_LABELS]} />
    </>
  );
}
