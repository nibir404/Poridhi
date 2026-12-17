import type { Metadata } from "next";
import { AccentLine } from "@/components/marketing/primitives";
import { StickyProductBar } from "@/components/marketing/StickyProductBar";
import Hero from "@/components/marketing/home/Hero";
import LiveLab from "@/components/marketing/home/LiveLab";
import Activity from "@/components/marketing/home/Activity";
import ProductsHead from "@/components/marketing/home/ProductsHead";
import ProductsRow1 from "@/components/marketing/home/ProductsRow1";
import ProductsRow2 from "@/components/marketing/home/ProductsRow2";
import TracksHead from "@/components/marketing/home/TracksHead";
import Tracks from "@/components/marketing/home/Tracks";
import MilestonePath from "@/components/marketing/home/MilestonePath";
import PukuCredits from "@/components/marketing/home/PukuCredits";
import HowALabWorks from "@/components/marketing/home/HowALabWorks";
import Progress from "@/components/marketing/home/Progress";
import Pricing from "@/components/marketing/home/Pricing";
import Faq from "@/components/marketing/home/Faq";
import Cta from "@/components/marketing/home/Cta";

export const metadata: Metadata = {
  title: { absolute: "Poridhi — Break it. Fix it. Then you own it." },
  description: "Every lab guide is free to read. Pay when you want a real machine to run it on. 700+ hands-on labs, AI exams and AI interviews.",
};

/** M01 · Home · Dark */
export default function HomePage() {
  return (
    <>
      <Hero />
      <AccentLine />
      <LiveLab />
      <Activity />
      <div id="products" className="scroll-mt-20">
        <ProductsHead />
        <ProductsRow1 />
      </div>
      <AccentLine colors={["", "bg-accent", "", "bg-success"]} />
      <div id="practice" className="scroll-mt-20">
        <ProductsRow2 />
      </div>
      <TracksHead />
      <Tracks />
      <MilestonePath />
      <AccentLine colors={["bg-accent", "", "", ""]} />
      <div id="puku" className="scroll-mt-20">
        <PukuCredits />
      </div>
      <HowALabWorks />
      <Progress />
      <Pricing />
      <Faq />
      <Cta />
      <StickyProductBar />
    </>
  );
}
