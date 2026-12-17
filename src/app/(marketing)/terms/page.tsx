import type { Metadata } from "next";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = { title: legalDocs.terms.title, description: legalDocs.terms.lead };

export default function TermsPage() {
  return <LegalView doc={legalDocs.terms} />;
}
