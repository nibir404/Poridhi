/* Dummy data for the secondary marketing pages (M04–M18). Copy mirrors Paper page "05 · Marketing · Dark". */
import type { Brand } from "@/components/marketing-pages/BrandIcon";

/* ---------------------------------- M04 Lab library ------------------------ */

export type Level = "Beginner" | "Intermediate" | "Advanced";
/** Library topic. Mega menu "By topic" links (/library?topic=…) and the chip row filter on this. */
export type LibTopic = "linux" | "networking" | "docker" | "kubernetes" | "terraform" | "aws" | "cicd";
export type LibraryLab = {
  slug: string;
  title: string;
  summary: string;
  brand: Brand;
  topic: LibTopic;
  group: string;
  level: Level;
  minutes: number;
  /** Launchable on the free plan (/library?price=free). */
  free?: boolean;
  /** Open sandbox with no checks (/library?type=playground). Defaults to "lab". */
  kind?: "lab" | "playground";
};

export const libraryGroups: { value: "all" | LibTopic; label: string; brand?: Brand }[] = [
  { value: "all", label: "All topics" },
  { value: "linux", label: "Linux and Bash", brand: "linux" },
  { value: "networking", label: "Networking", brand: "networking" },
  { value: "docker", label: "Docker", brand: "docker" },
  { value: "kubernetes", label: "Kubernetes", brand: "kubernetes" },
  { value: "terraform", label: "Terraform", brand: "terraform" },
  { value: "aws", label: "AWS Core", brand: "aws" },
  { value: "cicd", label: "CI/CD", brand: "cicd" },
];

export const libraryLabs: LibraryLab[] = [
  { slug: "expose-nginx", title: "Expose nginx through a load balancer", summary: "Map a container port and make it answer from outside the host.", brand: "docker", topic: "docker", group: "Docker", level: "Beginner", minutes: 20, free: true },
  { slug: "alb", title: "Application load balancer", summary: "Route traffic across two instances with health checks.", brand: "aws", topic: "aws", group: "AWS Core", level: "Intermediate", minutes: 30 },
  { slug: "file-permissions", title: "Fix broken file permissions", summary: "A web server can't read its own config. Find out why with ls, stat and chmod.", brand: "linux", topic: "linux", group: "Linux", level: "Beginner", minutes: 20, free: true },
  { slug: "ingress-lb", title: "Ingress with a cloud load balancer", summary: "Publish a service on a hostname with TLS.", brand: "kubernetes", topic: "kubernetes", group: "Kubernetes", level: "Advanced", minutes: 40 },
  { slug: "ip-route", title: "Route between two subnets", summary: "Add routes by hand until two hosts on different subnets can ping each other.", brand: "networking", topic: "networking", group: "Networking", level: "Beginner", minutes: 25, free: true },
  { slug: "remote-state", title: "Remote state with locking", summary: "Move state off your laptop and stop two applies from colliding.", brand: "terraform", topic: "terraform", group: "Terraform", level: "Intermediate", minutes: 35 },
  { slug: "build-push", title: "Build and push an image on every commit", summary: "Write a workflow that tests, builds and publishes.", brand: "cicd", topic: "cicd", group: "CI/CD", level: "Beginner", minutes: 25, free: true },
  { slug: "compose-db", title: "Compose a web app with a database", summary: "Run two services together and make them find each other.", brand: "docker", topic: "docker", group: "Docker", level: "Beginner", minutes: 30, free: true },
  { slug: "users-groups", title: "Users, groups and sudo", summary: "Create a team account, share a folder and give one person sudo, nothing more.", brand: "linux", topic: "linux", group: "Linux", level: "Beginner", minutes: 30, free: true },
  { slug: "s3-static", title: "Host a static site on S3", summary: "Serve a bucket over HTTPS behind a CDN.", brand: "aws", topic: "aws", group: "AWS Core", level: "Beginner", minutes: 25, free: true },
  { slug: "hpa", title: "Autoscale a deployment", summary: "Scale pods on CPU and watch the HPA react to load.", brand: "kubernetes", topic: "kubernetes", group: "Kubernetes", level: "Intermediate", minutes: 35 },
  { slug: "dns-debug", title: "Debug a DNS lookup end to end", summary: "Follow a name from resolv.conf to the authoritative server with dig.", brand: "networking", topic: "networking", group: "Networking", level: "Intermediate", minutes: 30 },
  { slug: "modules", title: "Write your first module", summary: "Wrap a VPC in a reusable module with inputs and outputs.", brand: "terraform", topic: "terraform", group: "Terraform", level: "Beginner", minutes: 30 },
  { slug: "multi-stage", title: "Shrink an image with multi-stage builds", summary: "Cut a 900 MB image down to under 50 MB.", brand: "docker", topic: "docker", group: "Docker", level: "Intermediate", minutes: 25 },
  { slug: "systemd-service", title: "Run a service with systemd", summary: "Write a unit file, make it restart on failure and read its logs with journalctl.", brand: "linux", topic: "linux", group: "Linux", level: "Intermediate", minutes: 30 },
  { slug: "deploy-gate", title: "Gate a deploy on tests", summary: "Block a release when the test job fails.", brand: "cicd", topic: "cicd", group: "CI/CD", level: "Intermediate", minutes: 30 },
  { slug: "k8s-first-pod", title: "Deploy your first pod", summary: "Run a pod, read its events and fix the image pull error on purpose.", brand: "kubernetes", topic: "kubernetes", group: "Kubernetes", level: "Beginner", minutes: 20, free: true },
  { slug: "netns-veth", title: "Connect namespaces with veth pairs", summary: "Build two network namespaces and a bridge, the way container runtimes do.", brand: "networking", topic: "networking", group: "Networking", level: "Intermediate", minutes: 35 },
  { slug: "iam-roles", title: "Least-privilege IAM roles", summary: "Give an instance exactly the access it needs, nothing more.", brand: "aws", topic: "aws", group: "AWS Core", level: "Advanced", minutes: 40 },
  { slug: "tf-first-apply", title: "Your first terraform apply", summary: "Init, plan and apply a small stack, then destroy it cleanly.", brand: "terraform", topic: "terraform", group: "Terraform", level: "Beginner", minutes: 20, free: true },
  { slug: "docker-networks", title: "Connect containers on a user network", summary: "Swap the default bridge for a user network and get DNS between containers.", brand: "docker", topic: "docker", group: "Docker", level: "Beginner", minutes: 20, free: true },
  { slug: "bash-log-parser", title: "Parse logs with a Bash script", summary: "Turn an access log into a top-10 report with awk, sort and uniq.", brand: "linux", topic: "linux", group: "Linux", level: "Intermediate", minutes: 35 },
  { slug: "k8s-config-secrets", title: "Config and secrets", summary: "Move settings out of the image into ConfigMaps and Secrets, then roll them.", brand: "kubernetes", topic: "kubernetes", group: "Kubernetes", level: "Intermediate", minutes: 30 },
  { slug: "vxlan-overlay", title: "Build a VXLAN overlay", summary: "Stretch one layer-2 network across two hosts with a VXLAN tunnel.", brand: "networking", topic: "networking", group: "Networking", level: "Advanced", minutes: 45 },
  { slug: "tf-import", title: "Import existing infrastructure", summary: "Bring hand-made resources under Terraform without recreating them.", brand: "terraform", topic: "terraform", group: "Terraform", level: "Advanced", minutes: 40 },
  /* Playgrounds: open machines with the tools installed and no checks. */
  { slug: "playground-ubuntu", title: "Ubuntu playground", summary: "A fresh Ubuntu machine with root. Try anything, break anything.", brand: "linux", topic: "linux", group: "Playground", level: "Beginner", minutes: 60, free: true, kind: "playground" },
  { slug: "playground-docker", title: "Docker playground", summary: "Docker and Compose ready to go. Pull, build and run without setup.", brand: "docker", topic: "docker", group: "Playground", level: "Beginner", minutes: 60, free: true, kind: "playground" },
  { slug: "playground-kubernetes", title: "Kubernetes playground", summary: "A three-node cluster with kubectl and Helm. Yours for the hour.", brand: "kubernetes", topic: "kubernetes", group: "Playground", level: "Intermediate", minutes: 60, kind: "playground" },
  { slug: "playground-terraform", title: "Terraform playground", summary: "Terraform with a sandbox AWS account. Apply freely, it's wiped after.", brand: "terraform", topic: "terraform", group: "Playground", level: "Intermediate", minutes: 60, kind: "playground" },
];

/* ---------------------------------- M07 Leaderboard ------------------------ */

export type Period = "weekly" | "monthly" | "all";
export type Podium = { initials: string; name: string; coins: number; group: string; modules: number };
export type BoardRow = { place: number; initials: string; name: string; group: string; coins: number };

export const leaderboard: Record<Period, { podium: [Podium, Podium, Podium]; rows: BoardRow[]; you: BoardRow; earned: number; total: number; ends?: string }> = {
  weekly: {
    podium: [
      { initials: "NA", name: "Nusrat Ahmed", coins: 4820, group: "Docker", modules: 9 },
      { initials: "RH", name: "Rafiq Hasan", coins: 4310, group: "Kubernetes", modules: 8 },
      { initials: "TS", name: "Tanvir Sarker", coins: 4055, group: "Terraform", modules: 8 },
    ],
    rows: [
      { place: 4, initials: "MK", name: "Maliha Khan", group: "Docker", coins: 3740 },
      { place: 5, initials: "SI", name: "Sabbir Islam", group: "CI/CD", coins: 3512 },
      { place: 6, initials: "FR", name: "Farhan Rahman", group: "Kubernetes", coins: 3298 },
      { place: 7, initials: "AC", name: "Ayesha Chowdhury", group: "Terraform", coins: 3104 },
    ],
    you: { place: 42, initials: "IA", name: "You", group: "Docker", coins: 1240 },
    earned: 120,
    total: 13868,
    ends: "Ends in 2d 14h 06m",
  },
  monthly: {
    podium: [
      { initials: "RH", name: "Rafiq Hasan", coins: 18240, group: "Kubernetes", modules: 21 },
      { initials: "NA", name: "Nusrat Ahmed", coins: 17610, group: "Docker", modules: 19 },
      { initials: "MK", name: "Maliha Khan", coins: 15980, group: "AWS Core", modules: 17 },
    ],
    rows: [
      { place: 4, initials: "TS", name: "Tanvir Sarker", group: "Terraform", coins: 15120 },
      { place: 5, initials: "AC", name: "Ayesha Chowdhury", group: "Terraform", coins: 14430 },
      { place: 6, initials: "SI", name: "Sabbir Islam", group: "CI/CD", coins: 13905 },
      { place: 7, initials: "FR", name: "Farhan Rahman", group: "Kubernetes", coins: 13280 },
    ],
    you: { place: 118, initials: "IA", name: "You", group: "Docker", coins: 4380 },
    earned: 860,
    total: 13868,
    ends: "Ends in 13d 14h 06m",
  },
  all: {
    podium: [
      { initials: "NA", name: "Nusrat Ahmed", coins: 214300, group: "Docker", modules: 64 },
      { initials: "SI", name: "Sabbir Islam", coins: 198750, group: "CI/CD", modules: 58 },
      { initials: "RH", name: "Rafiq Hasan", coins: 187420, group: "Kubernetes", modules: 55 },
    ],
    rows: [
      { place: 4, initials: "FR", name: "Farhan Rahman", group: "Kubernetes", coins: 171060 },
      { place: 5, initials: "MK", name: "Maliha Khan", group: "Docker", coins: 166340 },
      { place: 6, initials: "TS", name: "Tanvir Sarker", group: "Terraform", coins: 159870 },
      { place: 7, initials: "AC", name: "Ayesha Chowdhury", group: "Terraform", coins: 151200 },
    ],
    you: { place: 1204, initials: "IA", name: "You", group: "Docker", coins: 22410 },
    earned: 22410,
    total: 13868,
  },
};

/* ---------------------------------- M08 Verify ----------------------------- */

export const verifyRecords: Record<string, { name: string; group: string; modules: string; issued: string }> = {
  "PRD-2027-0412-7KQ9": { name: "Nusrat Ahmed", group: "Docker", modules: "3 of 3, with AI exam and AI interview", issued: "12 April 2027" },
  "PRD-2027-0301-K8S2": { name: "Rafiq Hasan", group: "Kubernetes", modules: "4 of 4, with AI exam", issued: "1 March 2027" },
  "PRD-7KQ9-2026": { name: "Rafi Hasan", group: "Kubernetes and AWS for DevOps Engineers", modules: "25 of 25, with AI exams and AI interviews", issued: "17 December 2026" },
  "PRD-2026-1130-LNX1": { name: "Imtiaz Ahmed", group: "Linux For DevOps", modules: "Module 1, with AI exam", issued: "30 November 2026" },
  "PRD-2026-1216-LNX2": { name: "Imtiaz Ahmed", group: "Linux For DevOps", modules: "Module 2, with AI exam", issued: "16 December 2026" },
};

/* ---------------------------------- M09 Pricing ---------------------------- */

export const freeFeatures = ["Every lab guide and command", "Walkthrough videos", "Quick checks and notes", "All 5 lab groups to explore"];
export const handsOnFeatures = [
  "Real VMs: terminal, Puku editor, database",
  "Cloud tray and exposed ports",
  "Check my work on every lab",
  "AI exam and AI interview in every module",
  "Group certificates and TA support",
  "Puku AI credits included",
];
export const compareRows = [
  { label: "Lab guides, commands and diagrams", free: true },
  { label: "Walkthrough videos, quick checks and notes", free: true },
  { label: "Lab groups and roadmap", free: true },
  { label: "Real VM with terminal, Puku editor and database", free: false },
  { label: "Check my work and hints", free: false },
  { label: "AI exam and AI interview in every module", free: false },
  { label: "Group certificates and TA support", free: false },
  { label: "Puku AI credits", free: false },
];
export const pricingFaq = [
  { q: "Do I need to pay to read labs?", a: "No. Every lab guide, command, diagram and walkthrough video is free. You only pay when you want a real machine to do the lab on." },
  { q: "What does ৳25,000 get me?", a: "Twelve months of Hands-on: a real VM for every lab, Check my work, the AI exam and AI interview in every module, group certificates, TA support and Puku AI credits." },
  { q: "How much lab time do I get?", a: "Each lab session runs for up to 2 hours and you can launch as many as you like. Fair use keeps machines fast for everyone." },
  { q: "What are Puku AI credits?", a: "Credits for Puku, the AI helper inside the editor and terminal. Hands-on includes a monthly allowance that covers normal daily use." },
  { q: "How do the AI exam and interview work?", a: "The exam gives you a real task on a real machine, checked step by step. The interview is a system design conversation on a whiteboard with feedback after every question." },
  { q: "Is the certificate verifiable?", a: "Yes. Every certificate has an ID that anyone can check on the Verify a certificate page." },
];

/* ---------------------------------- M10 About ------------------------------ */

export const aboutStats = [
  { value: 700, suffix: "+", label: "labs on real machines" },
  { value: 37, label: "lab groups" },
  { value: 1.2, decimals: 1, suffix: "M", label: "VM hours launched" },
  { value: 2021, from: 2010, label: "founded in Dhaka", accent: true },
];
export const positioning = [
  { k: "VIDEO COURSES", v: "You watch." },
  { k: "SANDBOXES", v: "You poke around." },
  { k: "PORIDHI", v: "You build it. It gets checked.", us: true },
];
export const principles = [
  { t: "Real machines, not simulations", b: "If prod can break, so can the lab." },
  { t: "Free to read, always", b: "Money never gates knowledge." },
  { t: "Hints, not answers", b: "Puku nudges. You type the fix." },
  { t: "Proof you can verify", b: "Every certificate links to its exam." },
];
export const audiences = [
  { t: "Students and career switchers", cta: "START WITH LINUX FOR DEVOPS", img: "/assets/marketing-pages/who-students.png", tone: "text-accent", href: "/start" },
  { t: "Working engineers", cta: "JUMP TO ANY MODULE", img: "/assets/marketing-pages/who-engineers.png", tone: "text-success", href: "/lab-groups" },
  { t: "Teams and bootcamps", cta: "TALK TO US", img: "/assets/marketing-pages/who-teams.png", tone: "text-warning", href: "/contact" },
];
export const timeline = [
  { y: "2021", t: "First labs" },
  { y: "2022", t: "A VM per learner" },
  { y: "2024", t: "Lab groups" },
  { y: "2025", t: "AI exam and interview" },
  { y: "2026 · NOW", t: "Puku inside every lab", now: true },
];
export const team = [
  { name: "Minhaz Rahman", role: "Founder · Platform", initials: "MR", hue: "var(--c-accent)" },
  { name: "Sadia Karim", role: "Head of curriculum", initials: "SK", hue: "var(--c-success)" },
  { name: "Arif Hossain", role: "Lab infrastructure", initials: "AH", hue: "var(--c-warning)" },
  { name: "Tasnim Noor", role: "Puku AI", initials: "TN", hue: "#2496ED" },
];

/* ---------------------------------- M11 FAQ -------------------------------- */

export type FaqItem = { q: string; a: string; diagram?: boolean };
export const faqCategories: { id: string; label: string; items: FaqItem[] }[] = [
  {
    id: "getting-started",
    label: "Getting started",
    items: [
      { q: "Do I need to pay to read labs?", a: "No. Every lab guide, command, diagram and walkthrough video is free. You only pay when you want a real machine to do the lab on." },
      { q: "How is a lab group organised?", a: "Each lab group is split into milestones. Every milestone has modules, and every module has labs, an AI exam and an AI interview.", diagram: true },
      { q: "Where should I start if I'm new?", a: "Start with Linux For DevOps. It assumes nothing and every later lab group builds on it. The Where are you starting screen will suggest a path." },
      { q: "Do I need my own cloud account?", a: "No. Every lab runs on a machine we start for you. Cloud labs use sandboxed accounts that are cleaned up when you finish." },
    ],
  },
  {
    id: "labs-and-machines",
    label: "Labs and machines",
    items: [
      { q: "What runs on a lab VM?", a: "A real Ubuntu machine with a terminal, the Puku editor and, where the lab needs it, a database and exposed ports." },
      { q: "Can I keep my work between sessions?", a: "Yes. Pausing a VM keeps its disk for 7 days. Your files in the editor are saved as you type." },
      { q: "What happens if I break the machine?", a: "That's the point. Reset the VM from the cloud tray and you get a clean machine in under a minute." },
      { q: "Can I use my own terminal?", a: "Every VM has an SSH command in the cloud tray, so you can connect from your own terminal if you prefer." },
    ],
  },
  {
    id: "plans-and-billing",
    label: "Plans and billing",
    items: [
      { q: "What does ৳25,000 get me?", a: "Twelve months of Hands-on: a real VM for every lab, Check my work, AI exams and interviews, group certificates, TA support and Puku AI credits." },
      { q: "How much lab time do I get?", a: "240 hours of VM time a year. The clock only runs while a VM is on. Reading never counts." },
      { q: "Which payment methods do you accept?", a: "bKash, Nagad, Rocket and all major cards. Teams can pay by bank transfer against an invoice." },
      { q: "Can I get a refund?", a: "Yes, within 7 days if you've used less than 10 hours of VM time. See the refund policy for the details." },
    ],
  },
  {
    id: "ai-exam-and-interview",
    label: "AI exam and interview",
    items: [
      { q: "How do the AI exam and interview work?", a: "The exam is a real task on a real machine, checked step by step. The interview is a system design conversation on a whiteboard with feedback after every question." },
      { q: "What happens if I fail an exam?", a: "You see exactly which checks failed and why. You can retake it after 24 hours, as many times as you need." },
      { q: "Is the AI grading fair?", a: "Checks read the machine, not your prose, so they're deterministic. The AI only explains what the checks found." },
    ],
  },
  {
    id: "certificates",
    label: "Certificates",
    items: [
      { q: "Is the certificate verifiable?", a: "Yes. Every certificate has an ID and a public link that shows who earned it and which exam is behind it." },
      { q: "When do I get a certificate?", a: "When you pass every module in a lab group, including its AI exam and AI interview." },
    ],
  },
  {
    id: "account-and-privacy",
    label: "Account and privacy",
    items: [
      { q: "What do you record during an interview?", a: "Your answer audio is transcribed for feedback and deleted after 30 days. You can delete it sooner from your profile." },
      { q: "Can I delete my account?", a: "Yes, from Settings. We remove your data within 30 days, except invoices we have to keep by law." },
      { q: "Do you share my data?", a: "No. We never sell personal data. See the privacy policy for the few processors we use." },
    ],
  },
];

/* ---------------------------------- M13–M15 Legal -------------------------- */

export type LegalDoc = { title: string; lead: string; updated: string; sections: { title: string; body: string; email?: string; emailSuffix?: string }[] };

export const legalDocs: Record<"privacy" | "terms" | "refund", LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    lead: "What we collect, why we collect it, and the choices you have. Written to be read, not skimmed past.",
    updated: "1 December 2026",
    sections: [
      { title: "Information we collect", body: "Account details you give us (name, email, phone for payment receipts), how you use Poridhi (labs opened, progress, exam and interview results), and payment status from our payment partners. We never see or store your full card or mobile-wallet details." },
      { title: "How we use it", body: "To run your labs, track progress, grade AI exams and interviews, issue verifiable certificates, prevent abuse of lab machines, and improve the curriculum. We don't sell personal data." },
      { title: "Lab machines and logs", body: "Commands run on lab VMs are logged to power Check my work and Puku hints. VMs and their disks are deleted when a session ends. Don't put real credentials or personal data on a lab machine." },
      { title: "Sharing", body: "Only with providers that help us run the service (cloud hosting, payments, email) under contract, or when the law requires it. Certificate pages are public only when you share their link." },
      { title: "Your choices", body: "You can download your data, correct it, or delete your account from Settings. Leaderboard visibility can be turned off at any time." },
      { title: "Contact", body: "Questions about privacy: ", email: "privacy@poridhi.io" },
    ],
  },
  terms: {
    title: "Terms of Service",
    lead: "The rules for using Poridhi, its lab machines and certificates.",
    updated: "1 December 2026",
    sections: [
      { title: "Your account", body: "One person per account. Keep your sign-in safe; you're responsible for activity on your account. You must be at least 16 to sign up." },
      { title: "Plans and access", body: "Reading labs is free. The Hands-on plan gives 12 months of lab machines, AI exams, AI interviews and Puku AI credits. Lab time counts only while a VM is running." },
      { title: "Acceptable use of lab machines", body: "Lab VMs are for learning. No crypto mining, scanning or attacking other systems, sending spam, or hosting anything unrelated to a lab. We may end sessions that break these rules." },
      { title: "Exams and certificates", body: "Exams and interviews must be your own work. Certificates earned through cheating can be revoked, and verification pages will show them as revoked." },
      { title: "Content and IP", body: "Lab guides, videos and exams belong to Poridhi. Code you write in a lab is yours." },
      { title: "Liability and changes", body: "The service is provided as is. We'll email you at least 14 days before material changes to these terms. Questions: ", email: "legal@poridhi.io" },
    ],
  },
  refund: {
    title: "Refund Policy",
    lead: "Short version: if a plan isn't working for you in the first 7 days and you've used little lab time, you get your money back.",
    updated: "1 December 2026",
    sections: [
      { title: "7-day refund window", body: "You can ask for a full refund of the Hands-on plan within 7 days of payment, as long as your use counts as light use." },
      { title: "What counts as light use", body: "Under 5 hours of lab machine time, no AI exam or interview taken, and no certificate issued." },
      { title: "Outages and failed labs", body: "If a lab machine fails on our side, the lab time is returned to your balance automatically. Longer outages are credited as extra plan days." },
      { title: "What isn't refundable", body: "Plans after the 7-day window, unused Puku AI credits, and accounts closed for breaking the Terms of Service." },
      { title: "How refunds are paid", body: "To the original payment method (card, bKash or Nagad) within 10 working days. Your access ends when the refund is issued." },
      { title: "Request a refund", body: "Email ", email: "support@poridhi.io", emailSuffix: " from your account email with the subject “Refund”." },
    ],
  },
};
