import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { SettingsProfileForm } from "@/components/profile/SettingsProfileForm";

export const metadata: Metadata = pageMeta({ title: "Settings", description: "Profile, preferences and account settings.", path: "/app/settings", noindex: true });

export default function SettingsPage() {
  return <SettingsProfileForm />;
}
