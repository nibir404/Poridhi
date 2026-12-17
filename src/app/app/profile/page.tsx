import type { Metadata } from "next";
import { Overview } from "@/components/profile/Overview";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <Overview />;
}
