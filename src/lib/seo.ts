import type { Metadata } from "next";
import { labGroups } from "@/data/labgroups";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL per environment (no trailing slash). */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "https://poridhi.io"
).replace(/\/$/, "");
export const siteName = "Poridhi";
export const siteTagline = "Break it. Fix it. Then you own it.";
export const siteDescription =
  "Hands-on labs on real machines. 700+ labs in lab groups and modules, AI exams that read the machine, AI interviews on a whiteboard, streaks, a leaderboard and the Puku AI editor. Every guide is free to read.";

/** Absolute URL for a site path. */
export const absoluteUrl = (path = "/") => `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;

type PageMetaInput = {
  /** Page title without the brand; the root template appends " · Poridhi". */
  title: string;
  description: string;
  /** Route path, used for the canonical URL and og:url. */
  path: string;
  /** Private screens (app, workspaces, auth) are kept out of search results. */
  noindex?: boolean;
  /** Share-card overrides (defaults are derived from the path and title). */
  og?: { eyebrow?: string; subtitle?: string; variant?: "lab" | "exam" | "interview" | "pricing" | "library" };
};

/** Share image URL for a page (rendered by /og). */
export function ogImageUrl(title: string, path: string, og?: PageMetaInput["og"], description?: string) {
  const variant =
    og?.variant ??
    (path.includes("exam") ? "exam" : path.includes("interview") ? "interview" : path.startsWith("/pricing") || path.includes("billing") || path.startsWith("/start") ? "pricing" : path.includes("library") || path.includes("lab-groups") ? "library" : "lab");
  const eyebrow =
    og?.eyebrow ??
    (path.startsWith("/app") ? "Poridhi app" : path.startsWith("/lab/") ? "Hands-on lab" : path.startsWith("/exam") ? "AI exam" : path.startsWith("/interview") ? "AI interview" : path.startsWith("/quiz") ? "Quiz" : "Poridhi");
  const q = new URLSearchParams({ title, eyebrow, variant });
  // The share-card font is Latin only: spell the taka sign out.
  const sub = (og?.subtitle ?? description)?.replace(/৳\s?/g, "BDT ");
  if (sub) q.set("subtitle", sub.length > 120 ? `${sub.slice(0, 117).trimEnd()}…` : sub);
  return `/og?${q.toString()}`;
}

/** Per-route metadata: title, description, canonical, Open Graph and Twitter, and robots for private screens. */
export function pageMeta({ title, description, path, noindex, og }: PageMetaInput): Metadata {
  const ogTitle = `${title} · ${siteName}`;
  const image = { url: ogImageUrl(title, path, og, description), width: 1200, height: 630, alt: `${title} — ${siteName}` };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName, locale: "en_US", url: path, title: ogTitle, description, images: [image] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
    ...(noindex ? { robots: privateRobots } : {}),
  };
}

export const privateRobots: Metadata["robots"] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};

/** Marketing routes that belong in the sitemap. */
export const marketingRoutes: { path: string; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.9 },
  { path: "/library", changeFrequency: "weekly", priority: 0.9 },
  { path: "/lab-groups", changeFrequency: "weekly", priority: 0.9 },
  { path: "/ai-exam", changeFrequency: "monthly", priority: 0.8 },
  { path: "/ai-interview", changeFrequency: "monthly", priority: 0.8 },
  { path: "/leaderboard", changeFrequency: "daily", priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/verify", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/refund", changeFrequency: "yearly", priority: 0.2 },
  ...labGroups.map((g) => ({ path: `/lab-groups/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
];
