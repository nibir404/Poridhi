import type { Metadata } from "next";
import { Suspense } from "react";
import { LabGroupsIndex } from "@/components/marketing-pages/LabGroupsIndex";
import { CtaBand } from "@/components/marketing-pages/primitives";
import { labGroups } from "@/data/labgroups";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Lab groups",
  description: `${labGroups.length} hands-on lab groups on real machines: DevOps on AWS, Kubernetes, Linux, system design, MLOps and more. Each module ends with an AI exam and an AI interview.`,
  path: "/lab-groups",
  og: { variant: "library" },
});

export default function LabGroupsPage() {
  return (
    <>
      <Suspense>
        <LabGroupsIndex />
      </Suspense>
      <CtaBand title="Not sure where to start?" lead="Most learners begin with Kubernetes and AWS for DevOps Engineers." primary={{ label: "Start free", href: "/start" }} secondary={{ label: "Browse single labs", href: "/library" }} />
    </>
  );
}
