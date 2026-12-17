import type { Metadata } from "next";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = { title: legalDocs.privacy.title, description: legalDocs.privacy.lead };

export default function PrivacyPage() {
  return <LegalView doc={legalDocs.privacy} />;
}
