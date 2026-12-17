import { type OgCardInput, renderOgCard } from "@/lib/og-card";

export const runtime = "nodejs";

const VARIANTS = new Set(["lab", "exam", "interview", "pricing", "library"]);

/** GET /og?title=…&eyebrow=…&subtitle=…&variant=lab|exam|interview|pricing|library → 1200×630 PNG. */
export async function GET(req: Request) {
  try {
    return await render(req);
  } catch (e) {
    console.error("og render failed", e);
    // Fall back to the static home card so shares never show a broken image.
    return Response.redirect(new URL("/opengraph-image", req.url), 307);
  }
}

async function render(req: Request) {
  const q = new URL(req.url).searchParams;
  const clip = (v: string | null, n: number) => (v ? v.replace(/৳\s?/g, "BDT ").slice(0, n) : undefined);
  const variant = q.get("variant");
  const res = await renderOgCard({
    title: clip(q.get("title"), 80) ?? "Break it. Fix it. Then you own it.",
    eyebrow: clip(q.get("eyebrow"), 40),
    subtitle: clip(q.get("subtitle"), 140),
    variant: variant && VARIANTS.has(variant) ? (variant as OgCardInput["variant"]) : "lab",
  });
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400");
  return res;
}
