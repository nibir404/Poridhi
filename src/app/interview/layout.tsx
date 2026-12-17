import type { Metadata } from "next";
import { privateRobots } from "@/lib/seo";

/** Private segment: never indexed, whatever a page sets for its own title. */
export const metadata: Metadata = { robots: privateRobots };

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
