import type { CourseKey } from "@/components/profile/logos";

export const profileStats = [
  { label: "Labs passed", value: 14 },
  { label: "Hands-on hours", value: 87, suffix: "h" },
  { label: "Current streak", value: 6, unit: "days" },
  { label: "Coins", value: 1240 },
] as const;

export const inProgress: { title: string; course: CourseKey; pct: number; module: string; href: string; primary?: boolean }[] = [
  { title: "Linux For DevOps", course: "linux", pct: 40, module: "Module 2 of 10", href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress", primary: true },
  { title: "Docker", course: "docker", pct: 10, module: "Module 1 of 8", href: "/app/lab-groups/kubernetes-aws-devops" },
];

export type ActivityKind = "lab" | "exam" | "quiz";
export const recentActivity: { kind: ActivityKind; title: string; course: CourseKey; meta: string; when: string }[] = [
  { kind: "lab", title: "Passed File permissions", course: "linux", meta: "Linux For DevOps", when: "2h ago" },
  { kind: "exam", title: "AI exam · scored 82", course: "linux", meta: "Linux For DevOps · Module 1", when: "Yesterday" },
  { kind: "quiz", title: "Quiz · 9 of 10", course: "linux", meta: "Linux For DevOps", when: "2d ago" },
  { kind: "lab", title: "Started Build your first image", course: "docker", meta: "Docker", when: "3d ago" },
];

export type HistoryStatus = "passed" | "progress" | "failed";
export const labHistory: { title: string; slug: string; course: CourseKey; courseName: string; date: string; status: HistoryStatus }[] = [
  { title: "Systemd services", slug: "systemd-services", course: "linux", courseName: "Linux For DevOps", date: "Dec 17", status: "progress" },
  { title: "File permissions", slug: "file-permissions", course: "linux", courseName: "Linux For DevOps", date: "Dec 17", status: "passed" },
  { title: "Build your first image", slug: "build-your-first-image", course: "docker", courseName: "Docker", date: "Dec 12", status: "progress" },
  { title: "Processes & signals", slug: "processes-and-signals", course: "linux", courseName: "Linux For DevOps", date: "Dec 15", status: "passed" },
  { title: "Users & groups", slug: "users-and-groups", course: "linux", courseName: "Linux For DevOps", date: "Dec 10", status: "failed" },
  { title: "Navigating the filesystem", slug: "navigating-the-filesystem", course: "linux", courseName: "Linux For DevOps", date: "Dec 08", status: "passed" },
  { title: "Package management", slug: "package-management", course: "linux", courseName: "Linux For DevOps", date: "Dec 05", status: "passed" },
  { title: "Shell scripting basics", slug: "shell-scripting-basics", course: "linux", courseName: "Linux For DevOps", date: "Dec 02", status: "passed" },
];
/** Totals shown on the filter (the account has more history than the visible page). */
export const historyCounts = { all: 18, passed: 14, progress: 2 };

export type BadgeIcon = "terminal" | "flame" | "sparkle" | "notebook" | "clock";
export const earnedBadges: { title: string; date: string; icon: BadgeIcon }[] = [
  { title: "First lab", date: "SEP 14", icon: "terminal" },
  { title: "5-day streak", date: "DEC 15", icon: "flame" },
  { title: "AI exam 80+", date: "DEC 16", icon: "sparkle" },
  { title: "Module cleared", date: "NOV 30", icon: "notebook" },
  { title: "50 hours", date: "NOV 22", icon: "clock" },
];
export const lockedBadges: { title: string; hint: string }[] = [
  { title: "30-day streak", hint: "Practise 30 days in a row" },
  { title: "Lab group done", hint: "Finish every module" },
  { title: "AI interview", hint: "Pass one AI interview" },
  { title: "Top 10 weekly", hint: "Reach the weekly top 10" },
  { title: "100 hours", hint: "13 hours to go" },
];

export const certificates = [
  { title: "Linux For DevOps · Module 1 certificate", issued: "Issued Nov 30, 2026", id: "PRD-2026-1130-LNX1" },
  { title: "Linux For DevOps · Module 2 certificate", issued: "Issued Dec 16, 2026", id: "PRD-2026-1216-LNX2" },
];

export const profileForm = {
  name: "Imtiaz Ahmed",
  username: "imtiaz",
  email: "imtiaz.ahmed@gmail.com",
  bio: "Backend developer moving into DevOps.",
  github: "imtiaz",
  linkedin: "",
  publicProfile: true,
};

export const billing = {
  plan: "Full access · yearly",
  price: "৳25,000",
  period: "/ year",
  renews: "Renews Mar 4, 2027 · bKash ending 4471",
  hoursUsed: 64,
  hoursTotal: 200,
  resets: "Resets Jan 4 · unused hours don’t roll over",
  invoices: [
    { date: "Sep 4, 2026", item: "Full access · yearly", amount: "৳25,000" },
    { date: "Aug 18, 2026", item: "Extra machine hours · 20h", amount: "৳1,200" },
    { date: "Mar 4, 2026", item: "Starter · 6 months", amount: "৳12,000" },
  ],
};
