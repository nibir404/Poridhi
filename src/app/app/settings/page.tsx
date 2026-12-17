import type { Metadata } from "next";
import { SettingsProfileForm } from "@/components/profile/SettingsProfileForm";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <SettingsProfileForm />;
}
