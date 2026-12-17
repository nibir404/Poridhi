import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";

export const metadata: Metadata = { title: "Home" };

export default function AppHomePage() {
  return (
    <Suspense fallback={null}>
      <HomeScreen />
    </Suspense>
  );
}
