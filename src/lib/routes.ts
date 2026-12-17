/**
 * Canonical demo routes. Every dynamic segment accepts any slug, but these are
 * the ones the demo data is written for, so links across the app point here.
 */
export const DEMO = {
  group: "kubernetes-aws-devops",
  module: "linux-for-devops",
  lab: "introduction-to-jq",
  exam: "users-and-groups",
  interview: "url-shortener",
  quiz: "processes",
} as const;

export const routes = {
  groups: "/app/lab-groups",
  group: (g: string = DEMO.group) => `/app/lab-groups/${g}`,
  /** Module contents grid. */
  module: (m: string = DEMO.module, g: string = DEMO.group) => `/app/lab-groups/${g}/${m}`,
  /** Module roadmap canvas (recorded classes, labs, quizzes and exams open from here). */
  canvas: (m: string = DEMO.module, g: string = DEMO.group) => `/app/lab-groups/${g}/${m}?state=in-progress`,
  labDetails: (lab: string = DEMO.lab) => `/app/labs/${lab}`,
  lab: (lab: string = DEMO.lab, state?: string) => `/lab/${lab}${state ? `?state=${state}` : ""}`,
  exam: (id: string = DEMO.exam, state?: string) => `/exam/${id}${state ? `?state=${state}` : ""}`,
  interview: (id: string = DEMO.interview, state?: string) => `/interview/${id}${state ? `?state=${state}` : ""}`,
  quiz: (id: string = DEMO.quiz) => `/quiz/${id}`,
  verify: (id: string) => `/verify?id=${encodeURIComponent(id)}`,
} as const;

/** Props for links that leave the site. */
export const external = { target: "_blank", rel: "noopener noreferrer" } as const;
