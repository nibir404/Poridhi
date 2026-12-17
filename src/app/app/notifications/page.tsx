import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { NotificationsPage } from "@/components/feedback/NotificationsPage";

export const metadata: Metadata = pageMeta({ title: "Notifications", description: "Lab, exam, streak and billing updates in one place.", path: "/app/notifications", noindex: true });

export default function Page() {
  return <NotificationsPage />;
}
