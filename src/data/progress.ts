/* Dummy data for Home, Streak and Leaderboard (Paper page "06 · Lab flow · Dark"). */

export const continueLab = {
  eyebrow: "Continue · Lab 04",
  title: "File permissions and umask",
  checksDone: 3,
  checksTotal: 5,
  minutesLeft: 12,
  href: "/lab/introduction-to-jq?state=terminal",
};

export const homeStats = {
  labsPassed: 14,
  labsThisWeek: 3,
  rank: 14,
  rankDelta: 5,
};

/** Hands-on hours chart. Paths are in a 600×190 viewBox (gridlines at 20/70/120/170). */
export const hoursChart = {
  days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
  you: "M0 110 C40 110 55 140 90 140 L150 140 C185 140 190 95 230 95 L300 95 C335 95 360 60 400 60 L460 60 C490 60 500 120 530 120 C560 120 575 100 600 98",
  area: "M0 110 C40 110 55 140 90 140 L150 140 C185 140 190 95 230 95 L300 95 C335 95 360 60 400 60 L460 60 C490 60 500 120 530 120 C560 120 575 100 600 98 L600 170 L0 170 Z",
  group: "M0 150 C40 150 60 128 100 128 L150 128 C190 128 200 155 240 150 C280 145 290 118 330 115 C370 112 380 40 420 40 L480 40 C510 40 520 85 600 80",
  /** y = 170 is 0h, every 25 units is 1h */
  baseline: 170,
  unitsPerHour: 25,
};

export const skills = [
  { name: "Users and groups", checks: 18, width: 90, href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" },
  { name: "Filesystem", checks: 12, width: 62, href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" },
  { name: "Bash safety", checks: 9, width: 46, href: "/app/labs/introduction-to-bash-scripting" },
  { name: "Permissions", checks: 3, width: 16, href: "/app/labs/introduction-to-jq" },
];

export const starterPaths = [
  { key: "linux", title: "Linux For DevOps", sub: "10 modules · start from zero", cta: "Start lab 01", href: "/lab/introduction-to-jq?state=ready", recommended: true, icon: "terminal" as const },
  { key: "docker", title: "Docker", sub: "Know Linux already", cta: "View group →", href: "/app/lab-groups/kubernetes-aws-devops", icon: "box" as const },
  { key: "library", title: "Browse 700+ labs", sub: "AWS, Kubernetes, Terraform", cta: "Browse lab groups →", href: "/app/lab-groups", icon: "search" as const },
];

export const starterSteps = [
  { n: "01", title: "Read the guide", sub: "Free, always" },
  { n: "02", title: "Launch a real VM", sub: "Ready in about 20 s" },
  { n: "03", title: "Pass the checks", sub: "Earn coins and streak" },
];

/* --------------------------------- Streak --------------------------------- */

export type DayStatus = "kept" | "freeze" | "missed" | "today" | "future" | "blank";

export const streak = {
  days: 6,
  best: "Best 11 days, in November",
  bestShort: "Best: 11 days, in November",
  todayStatus: "Not yet · 5h left",
  month: "December 2026",
  activeDays: 14,
  checksPassed: 23,
  freezesUsedNote: "freeze used, on the 5th",
  freezesUsed: 1,
  freezes: { have: 1, max: 2, nextIn: "Next in 1 day" },
  milestones: [
    { label: "7 days", progress: 86, reward: "+50", active: true },
    { label: "30 days", progress: 20, reward: "+200 · badge" },
    { label: "100 days", progress: 6, reward: "+1,000 · flair" },
  ],
};

/** December 2026 starts on a Tuesday. */
export const calendar: { day: number | null; status: DayStatus }[] = (() => {
  const out: { day: number | null; status: DayStatus }[] = [{ day: null, status: "blank" }];
  for (let d = 1; d <= 31; d++) {
    let status: DayStatus = "future";
    if (d < 17) status = d === 5 ? "freeze" : d === 10 ? "missed" : "kept";
    else if (d === 17) status = "today";
    out.push({ day: d, status });
  }
  return out;
})();

/* ------------------------------- Leaderboard ------------------------------ */

export type LeaderRow = { rank: number; initials: string; name: string; track: string; labs: number; points: number; you?: boolean };

export const leaderTop: LeaderRow[] = [
  { rank: 1, initials: "TR", name: "Tasnim Rahman", track: "Kubernetes", labs: 14, points: 1480 },
  { rank: 2, initials: "AH", name: "Arif Hossain", track: "AWS Core", labs: 12, points: 1290 },
  { rank: 3, initials: "NJ", name: "Nusrat Jahan", track: "Linux For DevOps", labs: 11, points: 1170 },
  { rank: 4, initials: "FC", name: "Fahim Chowdhury", track: "Docker", labs: 10, points: 1060 },
  { rank: 5, initials: "SI", name: "Sadia Islam", track: "Kubernetes", labs: 9, points: 980 },
  { rank: 6, initials: "RH", name: "Rakib Hasan", track: "Linux For DevOps", labs: 9, points: 940 },
  { rank: 7, initials: "MK", name: "Mehedi Karim", track: "Terraform", labs: 8, points: 880 },
  { rank: 8, initials: "AS", name: "Anika Sultana", track: "Docker", labs: 8, points: 840 },
  { rank: 9, initials: "TA", name: "Tanvir Ahmed", track: "AWS Core", labs: 7, points: 760 },
  { rank: 10, initials: "JA", name: "Jannat Ara", track: "Linux For DevOps", labs: 7, points: 700 },
];

export const leaderAround: LeaderRow[] = [
  { rank: 13, initials: "IK", name: "Imran Kabir", track: "Linux For DevOps", labs: 6, points: 660 },
  { rank: 14, initials: "IA", name: "You", track: "Linux For DevOps", labs: 6, points: 620, you: true },
  { rank: 15, initials: "SA", name: "Sumaiya Akter", track: "Docker", labs: 5, points: 600 },
];

export const yourWeek = {
  rank: 14,
  delta: 5,
  toNext: "40 points to #13",
  toTop: "80 to top 10",
  progress: 62,
  nudge: "Lab 04 is worth 100",
  nudgeHref: "/lab/introduction-to-jq?state=terminal",
};

export const pointsRules = [
  { label: "Pass a lab", value: "100" },
  { label: "Pass an AI exam", value: "150" },
  { label: "Pass a quiz", value: "40" },
  { label: "Keep your streak", value: "10 / day" },
];

export const weekResult = {
  eyebrow: "WEEK 51 · FINAL",
  rank: 9,
  delta: "↑ 10 from last week",
  body: "You made the top 10 with 780 points. Your best week so far.",
  stats: [
    { value: "+30 coins", label: "top 10 bonus" },
    { value: "7 labs", label: "passed" },
    { value: "7 days", label: "streak" },
  ],
};

export const privacyOptions = [
  { value: "full", label: "Full name", preview: "Imtiaz Ahmed" },
  { value: "initial", label: "First name and initial", preview: "Imtiaz A." },
  { value: "anon", label: "Anonymous", preview: "Engineer #4821" },
] as const;
