import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, pageMeta, siteName, siteUrl } from "@/lib/seo";
import { CompareTable, PricingFaq, PricingHero } from "@/components/marketing-pages/PricingSections";
import { CtaBand } from "@/components/marketing-pages/primitives";

export const metadata: Metadata = pageMeta({ title: "Pricing", description: "One plan, every lab. Read every guide free forever, or get a real VM, AI exams, AI interviews and certificates for ৳25,000 a year.", path: "/pricing" });

const productLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Poridhi Hands-on",
  description: "Twelve months of Hands-on: a real VM for every lab, Check my work, AI exams and AI interviews in every module, group certificates, TA support and Puku AI credits.",
  brand: { "@type": "Brand", name: siteName },
  image: absoluteUrl("/icon.png"),
  url: absoluteUrl("/pricing"),
  offers: {
    "@type": "Offer",
    price: "25000",
    priceCurrency: "BDT",
    availability: "https://schema.org/InStock",
    url: absoluteUrl("/pricing"),
    seller: { "@type": "Organization", name: siteName, url: siteUrl },
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: "25000",
      priceCurrency: "BDT",
      billingDuration: 1,
      unitCode: "ANN",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "ANN" },
    },
  },
};

export default function PricingPage() {
  return (
    <>
      <JsonLd data={productLd} />
      <PricingHero />
      <CompareTable />
      <PricingFaq />
      <CtaBand />
    </>
  );
}
