import { AppShell } from "@/components/app/AppShell";
import { PageColumn } from "@/components/profile/primitives";
import { ProfileHeader } from "@/components/profile/ProfileHeader";

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <PageColumn>
        <ProfileHeader />
        {children}
      </PageColumn>
    </AppShell>
  );
}
