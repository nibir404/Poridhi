import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { LibraryView } from "@/components/marketing-pages/LibraryView";

export const metadata: Metadata = { title: "Lab library", description: "700+ labs in lab groups and modules. Every guide is free to read." };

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
