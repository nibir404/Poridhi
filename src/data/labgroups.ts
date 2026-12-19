/* Lab groups → milestones → modules → content items. Copy and numbers mirror
   Paper page "06 · Lab flow · Dark" (L01–L04, L02.1, L03.01–L03.12). */

import { poridhiLabs } from "./labs/poridhi-meta";

export type LogoKey =
  | "k8s"
  | "aws"
  | "docker"
  | "anthropic"
  | "redis"
  | "mlflow"
  | "python"
  | "hf"
  | "go"
  | "bash"
  | "nginx";

export type Thumb =
  | { kind: "logos"; logos: { key: LogoKey; size: number }[]; glow: string; alpha?: number }
  | { kind: "text"; text: string; glow?: string; alpha?: number };

export type Topic =
  | "linux"
  | "containers"
  | "kubernetes"
  | "cloud"
  | "system-design"
  | "ml-ai"
  | "security"
  | "go-python"
  | "test";

export const TOPICS: { value: Topic | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "linux", label: "Linux and Bash" },
  { value: "containers", label: "Containers" },
  { value: "kubernetes", label: "Kubernetes" },
  { value: "cloud", label: "Cloud" },
  { value: "system-design", label: "System design" },
  { value: "ml-ai", label: "ML and AI" },
  { value: "security", label: "Security" },
  { value: "go-python", label: "Go and Python" },
  { value: "test", label: "Test" },
];

export type LabGroup = {
  slug: string;
  name: string;
  modules: number;
  labs: string;
  topic: Topic;
  thumb: Thumb;
  /** Present when the learner is enrolled. */
  progress?: { percent: number; module: number };
};

const L = (key: LogoKey, size = 48) => ({ key, size });

export const labGroups: LabGroup[] = [
  /* ---- My lab groups (enrolled) ---- */
  {
    slug: "kubernetes-aws-devops",
    name: "Kubernetes and AWS for DevOps Engineers",
    modules: 25,
    labs: "99+",
    topic: "kubernetes",
    thumb: { kind: "logos", logos: [L("k8s", 46), L("aws", 44)], glow: "#326CE5", alpha: 0.2 },
    progress: { percent: 27, module: 4 },
  },
  {
    slug: "mastering-aws-devops-s4",
    name: "Mastering AWS & DevOps S4",
    modules: 31,
    labs: "99+",
    topic: "cloud",
    thumb: { kind: "logos", logos: [L("aws", 48), L("docker", 40)], glow: "#FF9900", alpha: 0.15 },
    progress: { percent: 9, module: 2 },
  },
  {
    slug: "forward-deployed-engineer",
    name: "Forward Deployed Engineer",
    modules: 10,
    labs: "67",
    topic: "ml-ai",
    thumb: { kind: "logos", logos: [L("anthropic", 48)], glow: "#D4A27F", alpha: 0.15 },
    progress: { percent: 41, module: 5 },
  },
  /* ---- Test: labs copied verbatim from github.com/mdtareqhasan/poridhi-lab ---- */
  { slug: "poridhi-lab-test", name: "Poridhi Lab (test)", modules: 1, labs: "5", topic: "test", thumb: { kind: "text", text: "test", glow: "var(--c-accent)", alpha: 0.14 } },
  /* ---- Explore ---- */
  { slug: "system-design-aws", name: "System Design Labs Using AWS", modules: 20, labs: "99+", topic: "system-design", thumb: { kind: "logos", logos: [L("aws", 48), L("redis", 40)], glow: "#FF4438", alpha: 0.15 } },
  { slug: "mlops-with-cloud", name: "MLOps With Cloud", modules: 20, labs: "99+", topic: "ml-ai", thumb: { kind: "logos", logos: [L("mlflow", 46)], glow: "#0194E2", alpha: 0.18 } },
  { slug: "backend-python-aws", name: "Backend Engineering With Python & AWS", modules: 38, labs: "99+", topic: "go-python", thumb: { kind: "logos", logos: [L("python", 46)], glow: "#4B8BBE", alpha: 0.2 } },
  { slug: "ai-engineering-s1", name: "AI Engineering S1", modules: 10, labs: "29", topic: "ml-ai", thumb: { kind: "logos", logos: [L("hf", 48)], glow: "#FFD21E", alpha: 0.14 } },
  { slug: "go-and-aws-s1", name: "Building Systems With Go And AWS S1", modules: 45, labs: "99+", topic: "go-python", thumb: { kind: "logos", logos: [L("go", 64)], glow: "#00ADD8", alpha: 0.15 } },
  { slug: "container-networking", name: "Container Networking", modules: 1, labs: "9", topic: "containers", thumb: { kind: "logos", logos: [L("docker", 48)], glow: "#2496ED", alpha: 0.15 } },
  { slug: "build-vxlan-overlays", name: "Build VXLAN Overlays", modules: 1, labs: "5", topic: "linux", thumb: { kind: "text", text: "vxlan", glow: "var(--c-success)", alpha: 0.14 } },
  { slug: "mysql-scaling-proxysql", name: "MySQL Scaling with ProxySQL", modules: 1, labs: "6", topic: "system-design", thumb: { kind: "text", text: "mysql", glow: "#F29111", alpha: 0.14 } },
  { slug: "monitoring-go-prometheus", name: "Monitoring Go with Prometheus", modules: 1, labs: "7", topic: "go-python", thumb: { kind: "logos", logos: [L("go", 56)], glow: "#E6522C", alpha: 0.15 } },
  { slug: "scalable-web-scraping", name: "Scalable Web Scraping", modules: 2, labs: "17", topic: "go-python", thumb: { kind: "logos", logos: [L("python", 44)], glow: "#4B8BBE", alpha: 0.16 } },
  { slug: "linux-for-devops", name: "Linux For DevOps", modules: 6, labs: "48", topic: "linux", thumb: { kind: "logos", logos: [L("bash", 44)], glow: "#4EAA25", alpha: 0.15 } },
  { slug: "bash-scripting-deep-dive", name: "Bash Scripting Deep Dive", modules: 4, labs: "31", topic: "linux", thumb: { kind: "text", text: "#!/bin", glow: "#4EAA25", alpha: 0.12 } },
  { slug: "linux-internals", name: "Linux Internals: Processes and Memory", modules: 5, labs: "36", topic: "linux", thumb: { kind: "text", text: "/proc", glow: "#4EAA25", alpha: 0.12 } },
  { slug: "linux-networking", name: "Linux Networking From Scratch", modules: 6, labs: "42", topic: "linux", thumb: { kind: "logos", logos: [L("bash", 40), L("nginx", 40)], glow: "#009639", alpha: 0.14 } },
  { slug: "systemd-and-services", name: "systemd, Services and Logs", modules: 3, labs: "18", topic: "linux", thumb: { kind: "text", text: "systemctl", glow: "#4EAA25", alpha: 0.1 } },
  { slug: "storage-and-filesystems", name: "Storage and Filesystems", modules: 3, labs: "21", topic: "linux", thumb: { kind: "text", text: "ext4", glow: "var(--c-accent)", alpha: 0.12 } },
  { slug: "docker-zero-to-prod", name: "Docker From Zero to Production", modules: 8, labs: "64", topic: "containers", thumb: { kind: "logos", logos: [L("docker", 48)], glow: "#2496ED", alpha: 0.18 } },
  { slug: "container-runtimes", name: "Container Runtimes and Namespaces", modules: 4, labs: "27", topic: "containers", thumb: { kind: "text", text: "runc", glow: "#2496ED", alpha: 0.14 } },
  { slug: "nginx-and-reverse-proxies", name: "NGINX and Reverse Proxies", modules: 3, labs: "19", topic: "containers", thumb: { kind: "logos", logos: [L("nginx", 44)], glow: "#009639", alpha: 0.15 } },
  { slug: "compose-and-local-stacks", name: "Compose and Local Stacks", modules: 2, labs: "14", topic: "containers", thumb: { kind: "logos", logos: [L("docker", 44), L("redis", 36)], glow: "#2496ED", alpha: 0.14 } },
  { slug: "kubernetes-fundamentals", name: "Kubernetes Fundamentals", modules: 9, labs: "72", topic: "kubernetes", thumb: { kind: "logos", logos: [L("k8s", 48)], glow: "#326CE5", alpha: 0.2 } },
  { slug: "kubernetes-networking", name: "Kubernetes Networking and Ingress", modules: 6, labs: "44", topic: "kubernetes", thumb: { kind: "logos", logos: [L("k8s", 44), L("nginx", 40)], glow: "#326CE5", alpha: 0.18 } },
  { slug: "kubernetes-operators", name: "Operators and Controllers in Go", modules: 5, labs: "33", topic: "kubernetes", thumb: { kind: "logos", logos: [L("k8s", 44), L("go", 56)], glow: "#00ADD8", alpha: 0.15 } },
  { slug: "aws-networking", name: "AWS Networking: VPC to Transit", modules: 7, labs: "58", topic: "cloud", thumb: { kind: "logos", logos: [L("aws", 48)], glow: "#FF9900", alpha: 0.15 } },
  { slug: "aws-serverless", name: "Serverless on AWS", modules: 6, labs: "41", topic: "cloud", thumb: { kind: "text", text: "λ", glow: "#FF9900", alpha: 0.15 } },
  { slug: "terraform-on-aws", name: "Terraform on AWS", modules: 8, labs: "62", topic: "cloud", thumb: { kind: "text", text: "tf apply", glow: "#7B42BC", alpha: 0.18 } },
  { slug: "aws-observability", name: "Observability on AWS", modules: 5, labs: "37", topic: "cloud", thumb: { kind: "logos", logos: [L("aws", 44)], glow: "#FF9900", alpha: 0.12 } },
  { slug: "aws-databases", name: "Databases on AWS", modules: 5, labs: "34", topic: "cloud", thumb: { kind: "logos", logos: [L("aws", 44), L("redis", 36)], glow: "#FF4438", alpha: 0.12 } },
  { slug: "multi-account-aws", name: "Multi-account AWS Landing Zones", modules: 4, labs: "26", topic: "cloud", thumb: { kind: "text", text: "org/*", glow: "#FF9900", alpha: 0.12 } },
  { slug: "distributed-systems-labs", name: "Distributed Systems Labs", modules: 12, labs: "88", topic: "system-design", thumb: { kind: "text", text: "raft", glow: "var(--c-accent)", alpha: 0.15 } },
  { slug: "caching-at-scale", name: "Caching at Scale", modules: 4, labs: "28", topic: "system-design", thumb: { kind: "logos", logos: [L("redis", 44)], glow: "#FF4438", alpha: 0.15 } },
  { slug: "queues-and-streams", name: "Queues and Streams", modules: 5, labs: "35", topic: "system-design", thumb: { kind: "text", text: "pub/sub", glow: "var(--c-accent)", alpha: 0.12 } },
  { slug: "llm-apps-in-production", name: "LLM Apps in Production", modules: 7, labs: "46", topic: "ml-ai", thumb: { kind: "logos", logos: [L("hf", 44), L("python", 40)], glow: "#FFD21E", alpha: 0.12 } },
  { slug: "linux-hardening", name: "Linux Hardening", modules: 4, labs: "30", topic: "security", thumb: { kind: "text", text: "sudo -l", glow: "var(--c-danger)", alpha: 0.12 } },
  { slug: "cloud-security-iam", name: "Cloud Security and IAM", modules: 5, labs: "33", topic: "security", thumb: { kind: "text", text: "iam:*", glow: "var(--c-danger)", alpha: 0.12 } },
  { slug: "go-for-backend", name: "Go for Backend Engineers", modules: 9, labs: "70", topic: "go-python", thumb: { kind: "logos", logos: [L("go", 60)], glow: "#00ADD8", alpha: 0.15 } },
  { slug: "observability-prometheus", name: "Monitoring With Prometheus and Grafana", modules: 5, labs: "39", topic: "cloud", thumb: { kind: "text", text: "rate()", glow: "#E6522C", alpha: 0.15 } },
  { slug: "ci-cd-github-actions", name: "CI/CD With GitHub Actions", modules: 4, labs: "29", topic: "cloud", thumb: { kind: "text", text: "on: push", glow: "var(--c-accent)", alpha: 0.12 } },
];

export function getGroup(slug: string): LabGroup {
  return labGroups.find((g) => g.slug === slug) ?? labGroups[0];
}

/* ------------------------------ Milestones / modules ----------------------------- */

export type ModuleStatus = "passed" | "now" | "not-started";

export type Module = {
  slug: string;
  number: number;
  name: string;
  labs: number;
  thumb: Thumb;
  status: ModuleStatus;
  done?: number;
};

export type Milestone = {
  number: number;
  name: string;
  modules: Module[];
  percent: number;
};

const textThumb = (text: string, glow = "var(--c-accent)"): Thumb => ({ kind: "text", text, glow, alpha: 0.1 });

export const milestones: Milestone[] = [
  {
    number: 1,
    name: "Containers and Kubernetes",
    percent: 38,
    modules: [
      { slug: "linux-for-devops", number: 1, name: "Linux For DevOps", labs: 11, status: "passed", thumb: { kind: "logos", logos: [L("bash", 44)], glow: "#4EAA25", alpha: 0.15 } },
      { slug: "docker", number: 2, name: "Docker", labs: 30, status: "now", done: 12, thumb: { kind: "logos", logos: [L("docker", 48)], glow: "#2496ED", alpha: 0.18 } },
      { slug: "ingress", number: 3, name: "Ingress", labs: 2, status: "not-started", thumb: { kind: "logos", logos: [L("nginx", 44)], glow: "#009639", alpha: 0.15 } },
      { slug: "kubernetes", number: 4, name: "Kubernetes", labs: 48, status: "not-started", thumb: { kind: "logos", logos: [L("k8s", 46)], glow: "#326CE5", alpha: 0.2 } },
    ],
  },
  {
    number: 2,
    name: "Delivery and infrastructure",
    percent: 0,
    modules: [
      { slug: "github-actions", number: 5, name: "GitHub Actions", labs: 9, status: "not-started", thumb: textThumb("on: push") },
      { slug: "terraform", number: 6, name: "Terraform", labs: 14, status: "not-started", thumb: textThumb("tf plan", "#7B42BC") },
      { slug: "terraform-with-aws", number: 7, name: "Terraform With AWS", labs: 12, status: "not-started", thumb: { kind: "logos", logos: [L("aws", 44)], glow: "#7B42BC", alpha: 0.15 } },
      { slug: "helm", number: 8, name: "Helm Charts", labs: 8, status: "not-started", thumb: { kind: "logos", logos: [L("k8s", 42)], glow: "#326CE5", alpha: 0.14 } },
      { slug: "argo-cd", number: 9, name: "GitOps With Argo CD", labs: 7, status: "not-started", thumb: textThumb("sync") },
      { slug: "container-networking", number: 10, name: "Container Networking", labs: 9, status: "not-started", thumb: { kind: "logos", logos: [L("docker", 44)], glow: "#2496ED", alpha: 0.14 } },
      { slug: "registries", number: 11, name: "Image Registries and Supply Chain", labs: 6, status: "not-started", thumb: textThumb("sha256") },
    ],
  },
  {
    number: 3,
    name: "Cloud on AWS",
    percent: 0,
    modules: [
      { slug: "eks", number: 12, name: "EKS", labs: 16, status: "not-started", thumb: { kind: "logos", logos: [L("k8s", 42), L("aws", 40)], glow: "#FF9900", alpha: 0.14 } },
      { slug: "vpc", number: 13, name: "VPC Design", labs: 11, status: "not-started", thumb: textThumb("10.0/16", "#FF9900") },
      { slug: "iam", number: 14, name: "IAM for Workloads", labs: 8, status: "not-started", thumb: textThumb("iam:*", "var(--c-danger)") },
      { slug: "load-balancing", number: 15, name: "Load Balancing", labs: 7, status: "not-started", thumb: { kind: "logos", logos: [L("nginx", 42)], glow: "#009639", alpha: 0.14 } },
      { slug: "rds", number: 16, name: "RDS and ElastiCache", labs: 9, status: "not-started", thumb: { kind: "logos", logos: [L("redis", 40)], glow: "#FF4438", alpha: 0.14 } },
      { slug: "s3", number: 17, name: "S3 and Storage Classes", labs: 6, status: "not-started", thumb: textThumb("s3://", "#FF9900") },
      { slug: "autoscaling", number: 18, name: "Autoscaling", labs: 8, status: "not-started", thumb: textThumb("hpa") },
    ],
  },
  {
    number: 4,
    name: "Observability and reliability",
    percent: 0,
    modules: [
      { slug: "monitoring-with-prometheus", number: 19, name: "Monitoring With Prometheus", labs: 12, status: "not-started", thumb: textThumb("rate()", "#E6522C") },
      { slug: "tracing", number: 20, name: "Tracing", labs: 7, status: "not-started", thumb: textThumb("span") },
      { slug: "logging", number: 21, name: "Logging Pipelines", labs: 8, status: "not-started", thumb: textThumb("tail -f") },
      { slug: "slos", number: 22, name: "SLOs and Error Budgets", labs: 5, status: "not-started", thumb: textThumb("99.9%") },
      { slug: "chaos", number: 23, name: "Chaos Engineering", labs: 6, status: "not-started", thumb: textThumb("kill -9", "var(--c-danger)") },
      { slug: "incident-response", number: 24, name: "Incident Response", labs: 5, status: "not-started", thumb: textThumb("p1") },
      { slug: "capstone", number: 25, name: "Capstone: Ship a Platform", labs: 4, status: "not-started", thumb: textThumb("ship it") },
    ],
  },
];

export const allModules = milestones.flatMap((m) => m.modules);
export function getModule(slug: string): Module {
  if (slug === "test-labs") return testModule;
  return allModules.find((m) => m.slug === slug) ?? allModules[0];
}

/* ---------------------------------- L03 grid --------------------------------- */

export type GridLab = {
  slug: string;
  number: number;
  title: string;
  minutes: number;
  level: "Beginner" | "Intermediate";
  labTime: string;
  left: string;
  launches: string;
  thumb: Thumb;
  status?: "passed" | "next";
};

const bash: Thumb = { kind: "logos", logos: [L("bash", 40)], glow: "#4EAA25", alpha: 0.15 };

export const gridLabs: GridLab[] = [
  { slug: "aws-vpc-bash", number: 1, title: "AWS VPC Infrastructure Creation using Bash Script", minutes: 120, level: "Beginner", labTime: "40h", left: "38h", launches: "1/20", thumb: bash, status: "passed" },
  { slug: "introduction-to-jq", number: 2, title: "Introduction To jq", minutes: 90, level: "Beginner", labTime: "30h", left: "30h", launches: "0/20", thumb: { kind: "text", text: "./jq" }, status: "next" },
  { slug: "intro-bash-scripting", number: 3, title: "Introduction to Bash Scripting", minutes: 60, level: "Beginner", labTime: "20h", left: "20h", launches: "0/20", thumb: bash },
  { slug: "variables-in-bash", number: 4, title: "Variables in Bash Scripting", minutes: 90, level: "Beginner", labTime: "30h", left: "30h", launches: "0/20", thumb: bash },
  { slug: "arrays-in-bash", number: 5, title: "Arrays in Bash Scripting", minutes: 60, level: "Beginner", labTime: "20h", left: "20h", launches: "0/20", thumb: bash },
  { slug: "loops-in-bash", number: 6, title: "Loops and Conditionals in Bash", minutes: 60, level: "Beginner", labTime: "20h", left: "20h", launches: "0/20", thumb: bash },
  { slug: "functions-in-bash", number: 7, title: "Functions and Exit Codes", minutes: 60, level: "Beginner", labTime: "20h", left: "20h", launches: "0/20", thumb: bash },
  { slug: "text-processing", number: 8, title: "Text Processing With awk and sed", minutes: 90, level: "Intermediate", labTime: "30h", left: "30h", launches: "0/20", thumb: { kind: "text", text: "awk" } },
  { slug: "cron-and-scheduling", number: 9, title: "Scheduling Jobs With cron", minutes: 45, level: "Beginner", labTime: "15h", left: "15h", launches: "0/20", thumb: { kind: "text", text: "* * * * *" } },
  { slug: "ssh-and-keys", number: 10, title: "SSH, Keys and Bastion Hosts", minutes: 60, level: "Intermediate", labTime: "20h", left: "20h", launches: "0/20", thumb: { kind: "text", text: "ssh -J" } },
  { slug: "managing-sudo-access", number: 11, title: "Managing Sudo Access", minutes: 90, level: "Intermediate", labTime: "30h", left: "30h", launches: "0/20", thumb: bash },
];

/* ------------------------- Poridhi Lab (test) group ------------------------- */

export const TEST_GROUP = "poridhi-lab-test";
export const TEST_MODULE = "test-labs";
export const TEST_MODULE_HREF = `/app/lab-groups/${TEST_GROUP}/${TEST_MODULE}?state=grid`;

export const testModule: Module = { slug: TEST_MODULE, number: 1, name: "Poridhi Lab · Test labs", labs: poridhiLabs.length, status: "not-started", thumb: { kind: "text", text: "test", glow: "var(--c-accent)", alpha: 0.12 } };
export const testMilestone: Milestone = { number: 1, name: "Poridhi Lab (test)", percent: 0, modules: [testModule] };

const testThumb = (kind: string): Thumb => (kind === "k8s" ? { kind: "logos", logos: [L("k8s", 40)], glow: "#326CE5", alpha: 0.16 } : { kind: "text", text: "gemini", glow: "var(--c-accent)", alpha: 0.12 });

/** The five repo labs, in repo order. */
export const testGridLabs: GridLab[] = poridhiLabs.map((l, i) => ({
  slug: l.slug,
  number: i + 1,
  title: l.title,
  minutes: l.minutes,
  level: l.level === "Intermediate" ? "Intermediate" : "Beginner",
  labTime: "40h",
  left: "40h",
  launches: "0/20",
  thumb: testThumb(l.kind),
  status: i === 0 ? "next" : undefined,
}));

/** Milestones shown for a lab group. The test group has its own single module. */
export function getMilestones(groupSlug: string): Milestone[] {
  return groupSlug === TEST_GROUP ? [testMilestone] : milestones;
}

/** Labs shown in a module's grid. */
export function getGridLabs(moduleSlug: string): GridLab[] {
  return moduleSlug === TEST_MODULE ? testGridLabs : gridLabs;
}

/* ---------------------------------- L04 details ------------------------------- */

export type LabDetail = {
  slug: string;
  number: number;
  module: string;
  moduleSlug: string;
  /** Lab group the module belongs to (defaults to kubernetes-aws-devops). */
  groupSlug?: string;
  title: string;
  thumbText: string;
  level: string;
  minutes: number;
  summary: string;
  outcomes: string[];
  tasks: string[];
  labTime: string;
  left: string;
  launches: string;
  machine: string[];
  video: string;
};

export const labDetails: Record<string, LabDetail> = {
  "introduction-to-jq": {
    slug: "introduction-to-jq",
    number: 2,
    module: "Linux For DevOps",
    moduleSlug: "linux-for-devops",
    title: "Introduction To jq",
    thumbText: "./jq",
    level: "Beginner",
    minutes: 90,
    summary:
      "You get a fresh Ubuntu machine with the Puku editor and jq ready. You'll pull fields out of real JSON from an API, filter arrays, and reshape the output for a script. Expose any app with the load balancer button. End the session from the sidebar when you're done.",
    outcomes: ["Read and pretty-print any JSON from the terminal", "Select, filter and map arrays with jq expressions", "Feed cloud CLI output into shell scripts safely"],
    tasks: ["Install jq and print a JSON file", "Extract the name of every running instance", "Filter users older than 30 days", "Write the result to report.csv"],
    labTime: "30h",
    left: "30h",
    launches: "0/20",
    machine: ["Ubuntu 22.04", "Puku editor", "jq 1.7", "AWS CLI", "Load balancer"],
    video: "6:40",
  },
};

/* Details for the test labs: title, level, time, intro, "In this lab, you will" and step headings come from each README. */
const k8sSummary =
  "You get an Ubuntu machine with kubectl pointed at a two-node Kubernetes cluster. You'll create an nginx Pod with kubectl run and from a YAML manifest, watch it go from ContainerCreating to Running, then open a shell inside it with kubectl exec.";
for (const [i, l] of poridhiLabs.entries()) {
  const k8sLab = l.kind === "k8s";
  labDetails[l.slug] = {
    slug: l.slug,
    number: i + 1,
    module: "Poridhi Lab · Test labs",
    moduleSlug: "test-labs",
    groupSlug: "poridhi-lab-test",
    title: l.title,
    thumbText: k8sLab ? "kubectl" : "gemini",
    level: l.level,
    minutes: l.minutes,
    summary: l.intro || k8sSummary,
    outcomes: l.overview,
    tasks: k8sLab ? ["Pod my-nginx exists", "Pod is Running 1/1", "You opened a shell in the Pod with kubectl exec", "You ran nginx -v inside the container"] : l.checklist.map((c) => (c.part ? `${c.part} · ${c.label}` : c.label)),
    labTime: "40h",
    left: "40h",
    launches: "0/20",
    machine: k8sLab ? ["Ubuntu 22.04", "kubectl 1.31", "2-node cluster", "Puku editor", "nginx:latest"] : ["Ubuntu 22.04", "Docker", "Git", "Puku editor"],
    video: "—",
  };
}

export function getLabDetail(slug: string): LabDetail {
  if (labDetails[slug]) return labDetails[slug];
  const g = gridLabs.find((l) => l.slug === slug);
  const base = labDetails["introduction-to-jq"];
  if (!g) return base;
  return {
    ...base,
    slug,
    number: g.number,
    title: g.title,
    level: g.level,
    minutes: g.minutes,
    labTime: g.labTime,
    left: g.left,
    launches: g.launches,
    thumbText: g.thumb.kind === "text" ? g.thumb.text : "$_",
  };
}

/* ------------------------------- L03 canvas items ------------------------------ */

export type ItemType = "lab" | "class" | "quiz" | "exam" | "interview";

export type ContentItem = {
  id: string;
  type: ItemType;
  title: string;
  /** Short label used in the sidebar list. */
  short: string;
  meta: string;
  labSlug?: string;
};

export const moduleItems: ContentItem[] = [
  { id: "i1", type: "lab", title: "Mastering Linux File System Navigation", short: "Mastering Linux File System Navigation", meta: "Lab · 60 min", labSlug: "introduction-to-jq" },
  { id: "i2", type: "class", title: "Users, groups and who owns what", short: "Users, groups and who owns what", meta: "Recorded class · 38 min" },
  { id: "i3", type: "lab", title: "Linux User and Group Management", short: "Linux User and Group Management", meta: "Lab · 45 min", labSlug: "introduction-to-jq" },
  { id: "i4", type: "quiz", title: "Quiz · Users and groups", short: "Quiz · Users and groups", meta: "MCQ · 10 questions" },
  { id: "i5", type: "exam", title: "Checkpoint · Users and groups", short: "Checkpoint AI exam", meta: "AI exam · 3 steps · 45 min" },
  { id: "i6", type: "lab", title: "Managing Sudo Access", short: "Managing Sudo Access", meta: "Lab · 90 min", labSlug: "managing-sudo-access" },
  { id: "i7", type: "lab", title: "Mastering Linux File Permissions", short: "Mastering Linux File Permissions", meta: "Lab · 90 min", labSlug: "introduction-to-jq" },
  { id: "i8", type: "quiz", title: "Quiz · Permissions and sudo", short: "Quiz · Permissions and sudo", meta: "MCQ · 12 questions" },
  { id: "i9", type: "exam", title: "Final · Linux For DevOps", short: "Final AI exam", meta: "AI exam · 60 min" },
  { id: "i10", type: "interview", title: "AI interview · Linux For DevOps", short: "AI interview", meta: "AI interview · 45 min" },
];

/** Roadmap items for a module. The test module lists the five repo labs, then its quiz, exams and interview. */
export function getModuleItems(moduleSlug: string): ContentItem[] {
  if (moduleSlug !== TEST_MODULE) return moduleItems;
  const labs: Partial<ContentItem>[] = poridhiLabs.map((l) => ({ type: "lab", title: l.title, short: l.title, meta: `Lab · ${l.minutes} min`, labSlug: l.slug }));
  const rest: Partial<ContentItem>[] = [
    { type: "quiz", title: "Quiz · Poridhi Lab (test)", short: "Quiz · Test labs", meta: "MCQ · 10 questions", labSlug: undefined },
    { type: "exam", title: "Checkpoint · Poridhi Lab (test)", short: "Checkpoint AI exam", meta: "AI exam · 45 min", labSlug: undefined },
    { type: "quiz", title: "Quiz · Review", short: "Quiz · Review", meta: "MCQ · 12 questions", labSlug: undefined },
    { type: "exam", title: "Final · Poridhi Lab (test)", short: "Final AI exam", meta: "AI exam · 60 min", labSlug: undefined },
    { type: "interview", title: "AI interview · Poridhi Lab (test)", short: "AI interview", meta: "AI interview · 45 min", labSlug: undefined },
  ];
  return moduleItems.map((it, i) => ({ ...it, ...[...labs, ...rest][i] }));
}

/** Visual treatment of a roadmap node. */
export type NodeTone = "done" | "active" | "ready" | "failed" | "retake" | "open" | "locked";
export type BadgeTone = "success" | "accent" | "danger" | "warning" | "plain" | "muted";

export type NodeState = {
  tone: NodeTone;
  badge: string;
  badgeTone: BadgeTone;
  /** Bold title (current / next items). */
  strong?: boolean;
  /** Sidebar: tick, dot (current) or nothing. */
  side?: "done" | "current";
};

export type CanvasStateKey =
  | "not-started"
  | "in-progress"
  | "lab-running"
  | "lab-preview"
  | "check-failed"
  | "checkpoint-ready"
  | "retake-wait"
  | "final-ready"
  | "module-complete"
  | "group-complete"
  | "no-plan"
  | "collapsed";

export type NextUp = {
  label: string;
  labelTone: "muted" | "success" | "warning";
  title: string;
  secondary: string;
  primary: string;
};

export type CanvasState = {
  groupPercent: number;
  count: string;
  card: { status: string; statusTone: "accent" | "success" | "warning"; percent: number; note: string; complete?: boolean; noPlan?: boolean };
  nodes: NodeState[];
  next?: NextUp;
  otherCounts: [string, string, string];
  preview?: boolean;
  dialog?: boolean;
  collapsed?: boolean;
};

const done = (badge: string, side: NodeState["side"] = "done"): NodeState => ({ tone: "done", badge, badgeTone: "success", side });
const locked = (badge = "Locked"): NodeState => ({ tone: "locked", badge, badgeTone: "muted" });
const firstFive: NodeState[] = [done("Passed"), done("Watched"), done("Passed"), done("9 / 10"), done("Passed · 82")];
const firstFour: NodeState[] = firstFive.slice(0, 4);
const tail: NodeState[] = [locked(), locked(), locked("After quiz 2"), locked("After final exam")];

const inProgress: CanvasState = {
  groupPercent: 27,
  count: "5/10",
  card: { status: "IN PROGRESS", statusTone: "accent", percent: 33, note: "5 of 10 done · max 10 per module" },
  nodes: [...firstFive, { tone: "active", badge: "Next", badgeTone: "accent", strong: true, side: "current" }, ...tail],
  next: { label: "NEXT UP", labelTone: "muted", title: "Managing Sudo Access · 90 min", secondary: "Lab details", primary: "Start lab" },
  otherCounts: ["0/10", "0/6", "0/10"],
};

const fullDone: NodeState[] = [
  ...firstFive,
  done("Passed"),
  done("Passed"),
  done("11 / 12"),
  done("Passed · 88"),
  done("Passed · 81"),
];

export const canvasStates: Record<CanvasStateKey, CanvasState> = {
  "not-started": {
    groupPercent: 0,
    count: "0/10",
    card: { status: "NOT STARTED", statusTone: "accent", percent: 0, note: "0 of 10 done · 240h machine time left" },
    nodes: [
      { tone: "active", badge: "Start here", badgeTone: "accent", side: "current" },
      { tone: "open", badge: "38 min", badgeTone: "plain" },
      { tone: "open", badge: "45 min", badgeTone: "plain" },
      { tone: "open", badge: "10 Qs", badgeTone: "plain" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "90 min", badgeTone: "plain", strong: true },
      ...tail,
    ],
    next: { label: "NEXT UP", labelTone: "muted", title: "Mastering Linux File System Navigation · 60 min", secondary: "Lab details", primary: "Start lab" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "in-progress": inProgress,
  "lab-running": {
    ...inProgress,
    card: { ...inProgress.card, note: "5 of 10 done · 186h machine time left" },
    nodes: [...firstFive, { tone: "active", badge: "Running · 42 min left", badgeTone: "accent", strong: true, side: "current" }, ...tail],
    next: { label: "RUNNING", labelTone: "success", title: "Managing Sudo Access · machine stays on for 42m", secondary: "End session", primary: "Resume lab" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "lab-preview": {
    ...inProgress,
    card: { ...inProgress.card, note: "5 of 10 done · 186h machine time left" },
    nodes: [...firstFive, { tone: "active", badge: "Previewing", badgeTone: "accent", strong: true, side: "current" }, ...tail],
    next: undefined,
    preview: true,
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "check-failed": {
    ...inProgress,
    card: { ...inProgress.card, note: "5 of 10 done · 186h machine time left" },
    nodes: [...firstFive, { tone: "failed", badge: "2 of 3 checks", badgeTone: "danger", strong: true, side: "current" }, ...tail],
    next: { label: "RETRY", labelTone: "warning", title: "Managing Sudo Access · tasks 3 and 4 didn't pass", secondary: "Get a hint", primary: "Retry lab" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "checkpoint-ready": {
    groupPercent: 27,
    count: "4/10",
    card: { status: "IN PROGRESS", statusTone: "accent", percent: 27, note: "4 of 10 done · 192h machine time left" },
    nodes: [...firstFour, { tone: "ready", badge: "Start exam", badgeTone: "accent", side: "current" }, { tone: "open", badge: "After exam", badgeTone: "muted", strong: true }, ...tail],
    next: { label: "CHECKPOINT", labelTone: "muted", title: "AI exam · Users and groups · covers labs 01–03", secondary: "What's covered", primary: "Start exam" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "retake-wait": {
    groupPercent: 27,
    count: "4/10",
    card: { status: "IN PROGRESS", statusTone: "accent", percent: 27, note: "4 of 10 done · checkpoint retake in 22h" },
    nodes: [...firstFour, { tone: "retake", badge: "Retake in 22h", badgeTone: "warning", side: "current" }, { tone: "open", badge: "After exam", badgeTone: "accent", strong: true }, ...tail],
    next: { label: "NEXT UP", labelTone: "muted", title: "Managing Sudo Access · keep going while the retake unlocks", secondary: "Lab details", primary: "Start lab" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "final-ready": {
    groupPercent: 27,
    count: "8/10",
    card: { status: "FINAL STEPS", statusTone: "accent", percent: 80, note: "8 of 10 done · exam and interview left" },
    nodes: [...fullDone.slice(0, 8), { tone: "ready", badge: "Start exam", badgeTone: "accent", side: "current" }, locked("After exam")],
    next: { label: "FINAL EXAM", labelTone: "muted", title: "Final AI exam · covers all 9 labs · 45 min", secondary: "What's covered", primary: "Start exam" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "module-complete": {
    groupPercent: 27,
    count: "10/10",
    card: { status: "COMPLETE", statusTone: "success", percent: 100, note: "10 of 10 done · badge earned · +50 coins", complete: true },
    nodes: fullDone,
    next: { label: "DONE", labelTone: "success", title: "Next module: Docker · 14 labs", secondary: "See feedback", primary: "Open Docker" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  "group-complete": {
    groupPercent: 100,
    count: "10/10",
    card: { status: "COMPLETE", statusTone: "success", percent: 100, note: "10 of 10 done · badge earned · +50 coins", complete: true },
    nodes: fullDone,
    next: { label: "DONE", labelTone: "success", title: "Lab group complete · certificate ready", secondary: "See feedback", primary: "View certificate" },
    otherCounts: ["30/30", "2/2", "48/48"],
    dialog: true,
  },
  "no-plan": {
    groupPercent: 0,
    count: "0/10",
    card: { status: "GUIDES ONLY", statusTone: "warning", percent: 0, note: "Guides are free. Machines, exams and interview need a plan.", noPlan: true },
    nodes: [
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      { tone: "open", badge: "Locked", badgeTone: "muted" },
      locked(),
      locked(),
      locked("After quiz 2"),
      locked("After final exam"),
    ],
    next: { label: "NO PLAN", labelTone: "warning", title: "Run labs on real machines · ৳25,000 plan", secondary: "Read lab 01", primary: "See plan" },
    otherCounts: ["0/30", "0/2", "0/48"],
  },
  collapsed: { ...inProgress, collapsed: true },
};

export const CANVAS_STATE_LABELS: { value: CanvasStateKey; label: string }[] = [
  { value: "not-started", label: "L03.01 · Not started" },
  { value: "in-progress", label: "L03.02 · In progress" },
  { value: "lab-running", label: "L03.03 · Lab running" },
  { value: "lab-preview", label: "L03.04 · Lab preview" },
  { value: "check-failed", label: "L03.05 · Check failed" },
  { value: "checkpoint-ready", label: "L03.06 · Checkpoint ready" },
  { value: "retake-wait", label: "L03.07 · Exam retake wait" },
  { value: "final-ready", label: "L03.08 · Final exam ready" },
  { value: "module-complete", label: "L03.09 · Module complete" },
  { value: "group-complete", label: "L03.10 · Group complete" },
  { value: "no-plan", label: "L03.11 · No plan" },
  { value: "collapsed", label: "L03.12 · Sidebar collapsed" },
];

export const previewLab = {
  label: "LAB 05",
  title: "Understanding /etc/skel/ in Linux",
  summary: "Set up default files for new users, then create a user and check they got them.",
  tags: ["Beginner", "60 min", "3 tasks"],
  stats: [
    { label: "Lab time", value: "20h" },
    { label: "Left", value: "20h" },
    { label: "Launches", value: "0/20" },
  ],
  tasks: ["Add a .bashrc alias to /etc/skel", "Create user dev1 with a home folder", "Confirm dev1 got the alias"],
  note: "You can start any lab. Lab 04 is still your next one.",
};

export const certificate = {
  id: "PRD-7KQ9-2026",
  name: "Rafi Hasan",
  group: "Kubernetes and AWS for DevOps Engineers",
  stats: ["Avg exam 86%", "Interview 4.3 / 5"],
  coins: "+500 coins",
};

/* Milestone canvas (L02.1): module rows inside milestone 1. */
export type MilestoneRow = { label: string; number?: string; badge: string; tone: "passed" | "next" | "open" | "interview" };
export const milestoneRows: MilestoneRow[] = [
  { number: "01", label: "Linux For DevOps", badge: "Passed", tone: "passed" },
  { number: "02", label: "Docker", badge: "Next · lab 13 of 30", tone: "next" },
  { number: "03", label: "Ingress", badge: "2 labs", tone: "open" },
  { number: "04", label: "Kubernetes", badge: "48 labs", tone: "open" },
  { label: "Milestone AI interview", badge: "Opens after module 04", tone: "interview" },
];
