import type { MetadataRoute } from "next";
import { absoluteUrl, marketingRoutes } from "@/lib/seo";

/** Marketing routes only. App, workspace and auth screens are private and excluded. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return marketingRoutes.map(({ path, changeFrequency, priority }) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
  }));
}
