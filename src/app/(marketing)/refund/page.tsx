import type { Metadata } from "next";
import { LegalView } from "@/components/marketing-pages/LegalView";
import { legalDocs } from "@/data/marketing";

export const metadata: Metadata = { title: legalDocs.refund.title, description: legalDocs.refund.lead };

export default function RefundPage() {
  return <LegalView doc={legalDocs.refund} />;
}
