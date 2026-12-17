/* Data for home sections: Tracks, Milestone path, Puku, How a lab works. */

export type TrackIcon = "aws" | "docker" | "kubernetes" | "terraform" | "cicd";

export type Track = {
  name: string;
  topics: string;
  color: string;
  /** Radial glow at the bottom of the icon tile (from the design, alpha included). */
  glow: string;
  icon: TrackIcon;
  modules: number;
  labs: number;
  href: string;
};

export const tracks: Track[] = [
  { name: "AWS Core", topics: "IAM · VPC · EC2 · S3 · RDS", color: "#FF9900", glow: "#FF99002E", icon: "aws", modules: 3, labs: 186, href: "/library?track=aws" },
  { name: "Docker", topics: "Images · networks · Compose", color: "#2496ED", glow: "#2496ED2E", icon: "docker", modules: 3, labs: 94, href: "/library?track=docker" },
  { name: "Kubernetes", topics: "Pods · ingress · EKS", color: "#326CE5", glow: "#326CE52E", icon: "kubernetes", modules: 3, labs: 158, href: "/library?track=kubernetes" },
  { name: "Terraform", topics: "State · modules · real infra", color: "#844FBA", glow: "#844FBA33", icon: "terraform", modules: 3, labs: 121, href: "/library?track=terraform" },
  { name: "CI/CD", topics: "Actions · ECR · GitOps", color: "#2088FF", glow: "#2088FF2E", icon: "cicd", modules: 3, labs: 153, href: "/library?track=cicd" },
];

export type MilestoneModule = {
  n: string;
  name: string;
  status: "passed" | "next" | "locked";
  /** Right-hand pill text. */
  meta: string;
  /** What the "Next up" bar says when this module is selected. */
  nextUp: string;
};

export const milestoneModules: MilestoneModule[] = [
  { n: "01", name: "Linux For DevOps", status: "passed", meta: "Passed", nextUp: "Linux For DevOps · Review · All 9 labs passed" },
  { n: "02", name: "Docker", status: "next", meta: "Next · lab 13 of 30", nextUp: "Docker · Lab 13 · Multi-stage builds" },
  { n: "03", name: "Ingress", status: "locked", meta: "2 labs", nextUp: "Ingress · Lab 1 · Routing with NGINX" },
  { n: "04", name: "Kubernetes", status: "locked", meta: "48 labs", nextUp: "Kubernetes · Lab 1 · Pods and ReplicaSets" },
];

export type LabStep = {
  title: string;
  body: string;
  link?: { label: string; href: string };
};

export const labSteps: LabStep[] = [
  { title: "Pick a lab", body: "Browse a lab group, open a module and pick the next lab. Each one says what you'll build and how long it takes." },
  {
    title: "Launch a real VM",
    body: "Your machine boots with Ubuntu, the Puku editor and the lab's tools in about 20 seconds. Lab time starts when the terminal connects.",
    link: { label: "Try it above →", href: "/lab/introduction-to-jq?state=ready" },
  },
  { title: "Follow the guide", body: "Steps sit on the left, the terminal on the right. Run each command on the real machine and watch what happens." },
  { title: "Check your work", body: "Hit Check and the grader inspects the machine itself: files, services and config. You see exactly what passed." },
  { title: "Finish and earn coins", body: "Pass every check to finish the lab, earn coins and unlock the next one in the module." },
];
