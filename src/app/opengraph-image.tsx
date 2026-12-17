import { OG_SIZE, renderOgCard } from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "Poridhi — Break it. Fix it. Then you own it. Hands-on labs on real machines.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgCard({
    eyebrow: "Hands-on labs",
    title: "Break it. Fix it. Then you own it.",
    subtitle: "700+ labs on real machines, AI exams and AI interviews.",
    variant: "lab",
  });
}
