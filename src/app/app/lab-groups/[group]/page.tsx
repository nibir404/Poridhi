import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupRoute } from "@/components/browse/RouteViews";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { getGroup } from "@/data/labgroups";

type Props = { params: Promise<{ group: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await params;
  return { title: getGroup(group).name };
}

export default async function GroupPage({ params }: Props) {
  const { group } = await params;
  return (
    <>
      <Suspense fallback={null}>
        <GroupRoute group={group} />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "grid", label: "L02 · Modules · Grid" },
          { value: "canvas", label: "L02.1 · Milestone · Canvas" },
        ]}
      />
    </>
  );
}
