import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = pageMeta({ title: legalDocs.refund.title, description: legalDocs.refund.lead, path: "/refund" });

export default function RefundPage() {
  return <LegalView doc={legalDocs.refund} />;
}
