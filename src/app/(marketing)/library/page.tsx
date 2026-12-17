import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LibraryView } from "@/components/marketing-pages/LibraryView";

export const metadata: Metadata = pageMeta({ title: "Lab library", description: "Browse 700+ hands-on labs in lab groups and modules: Linux, Docker, Kubernetes, AWS and more. Every guide is free to read.", path: "/library" });

export default function LibraryPage() {
  return (
    <>
      <Suspense>
        <LibraryView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "Labs" },
          { value: "loading", label: "Loading" },
          { value: "empty", label: "No results" },
        ]}
      />
    </>
  );
}
