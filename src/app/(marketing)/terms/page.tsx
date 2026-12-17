import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = pageMeta({ title: legalDocs.terms.title, description: legalDocs.terms.lead, path: "/terms" });

export default function TermsPage() {
  return <LegalView doc={legalDocs.terms} />;
}
