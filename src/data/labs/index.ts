/* Lab registry: /lab/[id] resolves its slug here. */

import { getLab, labs as jqLabs, type Lab } from "../lab";
import { gridLabs, moduleItems } from "../labgroups";
import { poridhiWorkspaceLabs } from "./poridhi";

export const labRegistry: Record<string, Lab> = {
  ...jqLabs,
  ...Object.fromEntries(poridhiWorkspaceLabs.map((l) => [l.id, l])),
};

/** Slugs other screens already link to that have no lab of their own yet: they open the designed jq lab. */
const legacy = new Set<string>([
  "users-and-groups",
  "introduction-to-bash-scripting",
  "managing-sudo-access",
  "working",
  ...gridLabs.map((l) => l.slug),
  ...moduleItems.flatMap((i) => (i.labSlug ? [i.labSlug] : [])),
]);

/** The lab for a slug, or null when nothing has that slug (→ 404). */
export function findLab(slug: string): Lab | null {
  if (labRegistry[slug]) return labRegistry[slug];
  if (legacy.has(slug)) return getLab(slug);
  return null;
}
