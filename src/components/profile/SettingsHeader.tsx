"use client";

import { usePathname } from "next/navigation";
import { RouteSegmented } from "./primitives";

export function SettingsHeader() {
  const path = usePathname();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft pb-4">
      <h1 className="text-[22px] leading-[28px] font-medium tracking-[-0.01em] text-ink">Settings</h1>
      <RouteSegmented
        active={path.startsWith("/app/settings/billing") ? "billing" : "profile"}
        options={[
          { key: "profile", href: "/app/settings", label: "Profile" },
          { key: "billing", href: "/app/settings/billing", label: "Plan & billing" },
        ]}
      />
    </div>
  );
}
