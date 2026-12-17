/** Copy for the home page's Progress, Pricing, FAQ and CTA rows (Paper M01 · Home · Dark). */

export const progressTerminal: { prompt?: string; text: string; tone?: "ink-2" | "success" | "warning" }[] = [
  { prompt: "ubuntu@lab:~$ ", text: "umask 027" },
  { prompt: "ubuntu@lab:~$ ", text: "touch report.txt && ls -l report.txt" },
  { text: "-rw-r----- 1 ubuntu devs 0 Dec 17 19:42 report.txt", tone: "ink-2" },
  { prompt: "ubuntu@lab:~$ ", text: "check" },
  { text: "✓ umask_set ✓ group_read ✓ others_none", tone: "success" },
  { text: "· sticky_bit_on_shared · setgid_on_project", tone: "warning" },
];

export type HomePlan = {
  id: "free" | "hands-on";
  name: string;
  badge?: string;
  price: number;
  priceNote?: string;
  sub: string;
  features: string[];
  highlight?: string;
  cta: { label: string; href: string };
};

export const homePlans: HomePlan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    sub: "No account needed to read",
    features: ["Every lab guide and command", "Walkthrough videos", "Quick checks and notes", "All 5 lab groups to explore"],
    cta: { label: "Browse labs", href: "/library" },
  },
  {
    id: "hands-on",
    name: "Hands-on",
    badge: "12 MONTHS",
    price: 25000,
    priceNote: "one plan",
    sub: "Everything in Free, plus",
    features: [
      "Real VMs: terminal, Puku editor, database",
      "Cloud tray and exposed ports",
      "Check my work on every lab",
      "AI exam and AI interview in every module",
      "Group certificates and TA support",
    ],
    highlight: "Puku AI credits included",
    cta: { label: "Start a free lab", href: "/start/plan" },
  },
];

export const homeFaqs: { q: string; a: string }[] = [
  {
    q: "Do I need to pay to read labs?",
    a: "No. Every lab guide, command, diagram and walkthrough video is free. You only pay when you want a real machine to do the lab on.",
  },
  {
    q: "What does ৳25,000 get me?",
    a: "Twelve months of hands-on access: a real VM for every lab, Check my work, the AI exam and AI interview in each module, group certificates and TA support.",
  },
  {
    q: "How much lab time do I get?",
    a: "Enough to finish every lab in your groups with room to repeat them. Your machine pauses when you step away, so idle time never eats your hours.",
  },
  {
    q: "What are Puku AI credits?",
    a: "Credits for Puku, the AI helper in the lab editor. Ask it to explain an error or a command; the plan includes a monthly allowance.",
  },
  {
    q: "How do the AI exam and interview work?",
    a: "At the end of each module you solve tasks on a live machine, then talk through your work with an AI interviewer. Both are graded against real checks.",
  },
  {
    q: "Is the certificate verifiable?",
    a: "Yes. Each certificate has a public link and ID that anyone can open to see the skills you proved and the labs behind them.",
  },
];
