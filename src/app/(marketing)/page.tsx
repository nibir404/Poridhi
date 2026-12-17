import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, pageMeta, siteDescription, siteName, siteTagline, siteUrl } from "@/lib/seo";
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

const homeDescription =
  "Every lab guide is free to read. Pay when you want a real machine to run it on. 700+ hands-on labs, AI exams and AI interviews.";

const homeImage = { url: "/opengraph-image", width: 1200, height: 630, alt: `${siteName} — ${siteTagline}` };

export const metadata: Metadata = {
  ...pageMeta({ title: "Hands-on labs on real machines", description: homeDescription, path: "/" }),
  title: { absolute: `${siteName} — ${siteTagline}` },
  openGraph: { type: "website", siteName, locale: "en_US", url: "/", title: `${siteName} — ${siteTagline}`, description: homeDescription, images: [homeImage] },
  twitter: { card: "summary_large_image", title: `${siteName} — ${siteTagline}`, description: homeDescription, images: [homeImage] },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: siteName,
    url: siteUrl,
    logo: absoluteUrl("/icon.png"),
    slogan: siteTagline,
    description: siteDescription,
    // TODO: replace with Poridhi's real social profiles.
    sameAs: ["https://www.facebook.com/poridhi", "https://www.linkedin.com/company/poridhi", "https://www.youtube.com/@poridhi", "https://github.com/poridhi"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteName,
    url: siteUrl,
    inLanguage: "en",
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/library?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  },
];

/** M01 · Home · Dark */
export default function HomePage() {
  return (
    <>
      <JsonLd data={structuredData} />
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
