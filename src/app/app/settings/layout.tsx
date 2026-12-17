import { AppShell } from "@/components/app/AppShell";
import { PageColumn } from "@/components/profile/primitives";
import { SettingsHeader } from "@/components/profile/SettingsHeader";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <PageColumn className="gap-6">
        <SettingsHeader />
        {children}
      </PageColumn>
    </AppShell>
  );
}
