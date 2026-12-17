import type { Metadata } from "next";
import { CompareTable, PricingFaq, PricingHero } from "@/components/marketing-pages/PricingSections";
import { CtaBand } from "@/components/marketing-pages/primitives";

export const metadata: Metadata = { title: "Pricing", description: "One plan. Every lab. Read everything free, forever. Pay once when you want your hands on a real machine." };

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <CompareTable />
      <PricingFaq />
      <CtaBand />
    </>
  );
}
