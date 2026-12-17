import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = pageMeta({ title: legalDocs.privacy.title, description: legalDocs.privacy.lead, path: "/privacy" });

export default function PrivacyPage() {
  return <LegalView doc={legalDocs.privacy} />;
}
