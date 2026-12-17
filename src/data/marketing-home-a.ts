/** Dummy data for the home page activity strip and product mocks (group A sections). */

export type ActivityIcon = "check" | "terminal" | "award" | "mic";

export const activityItems: { icon: ActivityIcon; title: string; meta: string }[] = [
  { icon: "check", title: "Lab passed", meta: "Bridge networks · 2 min ago" },
  { icon: "terminal", title: "VM launched", meta: "EKS cluster · 4 min ago" },
  { icon: "award", title: "Module done", meta: "Terraform · M2 · 6 min ago" },
  { icon: "mic", title: "Interview finished", meta: "Docker · 9 min ago" },
];

export const labChecks = ["Container is running", "Port 8080 answers with 200", "Load balancer targets :8080"];

export type LibraryBrand = "docker" | "aws" | "k8s" | "terraform";

export type LibraryLab = { title: string; track: string; level: string; minutes: number; brand: LibraryBrand };

export const libraryDefaultQuery = "load balancer";
/** Count shown for the default query (the full catalogue has more than this demo list). */
export const libraryDefaultCount = 18;

export const libraryLabs: LibraryLab[] = [
  { title: "Expose nginx through a load balancer", track: "Docker", level: "Beginner", minutes: 20, brand: "docker" },
  { title: "Application Load Balancer on AWS", track: "AWS Core", level: "Intermediate", minutes: 30, brand: "aws" },
  { title: "Ingress with a cloud load balancer", track: "Kubernetes", level: "Advanced", minutes: 40, brand: "k8s" },
  { title: "Auto Scaling group behind a load balancer", track: "AWS Core", level: "Intermediate", minutes: 35, brand: "aws" },
  { title: "Bridge networks between containers", track: "Docker", level: "Beginner", minutes: 15, brand: "docker" },
  { title: "Launch an EKS cluster with eksctl", track: "AWS Core", level: "Intermediate", minutes: 35, brand: "aws" },
  { title: "Remote state with S3 and DynamoDB", track: "Terraform", level: "Intermediate", minutes: 25, brand: "terraform" },
  { title: "Rolling updates with Deployments", track: "Kubernetes", level: "Beginner", minutes: 25, brand: "k8s" },
  { title: "Multi-stage Docker builds", track: "Docker", level: "Intermediate", minutes: 20, brand: "docker" },
  { title: "Terraform modules for a VPC", track: "Terraform", level: "Advanced", minutes: 40, brand: "terraform" },
  { title: "Network policies between namespaces", track: "Kubernetes", level: "Advanced", minutes: 30, brand: "k8s" },
  { title: "Static site on S3 and CloudFront", track: "AWS Core", level: "Beginner", minutes: 20, brand: "aws" },
];

export type CheckStatus = "pass" | "fail" | "pending";
export type ExamCheck = { label: string; status: CheckStatus; detail?: string };
export type ExamStep = {
  name: string;
  points: number;
  status: "done" | "partial" | "todo";
  ranAgo: string;
  checks: ExamCheck[];
};

export const examSteps: ExamStep[] = [
  {
    name: "Accounts",
    points: 20,
    status: "done",
    ranAgo: "ran 2m ago",
    checks: [
      { label: "alice exists with /bin/bash", status: "pass" },
      { label: "bob exists with a home dir", status: "pass" },
      { label: "alice is in group ops", status: "pass" },
      { label: "bob's password is locked", status: "pass" },
    ],
  },
  {
    name: "Sudo rules",
    points: 30,
    status: "partial",
    ranAgo: "ran 8s ago",
    checks: [
      { label: "alice can run systemctl", status: "pass" },
      { label: "bob has no sudo", status: "pass" },
      { label: "alice can't run anything else", status: "fail", detail: "sudo -l -U alice: (ALL) ALL" },
      { label: "sudoers file is valid (0440)", status: "fail" },
    ],
  },
  {
    name: "Clean-up",
    points: 25,
    status: "todo",
    ranAgo: "not run yet",
    checks: [
      { label: "temp users are removed", status: "pending" },
      { label: "/srv has no world-writable files", status: "pending" },
      { label: "sudo actions are logged", status: "pending" },
    ],
  },
];

export const interviewQuestion = {
  tag: "High-level design",
  question: "How will users be redirected from a short URL to the original long URL?",
  hint: "Draw it on the whiteboard, then explain it out loud.",
};

/** Waveform bar heights (px) from the design. */
export const waveformBars = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 22, 16, 10, 18, 8, 12, 20, 6, 4, 4, 4, 4];
