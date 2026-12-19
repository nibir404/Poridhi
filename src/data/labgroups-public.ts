/* Public (marketing) view of lab groups: copy and sample modules for /lab-groups and
   /lab-groups/[slug]. Group list, thumbnails and topics come from labgroups.ts. */
import { allModules, labGroups, TOPICS, type LabGroup, type Thumb, type Topic } from "./labgroups";

export type PublicModule = { slug: string; number: number; name: string; labs: number; thumb: Thumb; quiz: boolean; exam: boolean; interview: boolean };

const topicBlurb: Record<Topic, string> = {
  linux: "Work on a real Linux machine from the first command: files, users, processes, networking and the scripts that tie them together.",
  containers: "Build, ship and debug containers on a real host, then wire them together the way production does.",
  kubernetes: "Run real clusters: deploy, expose, scale and break workloads, then fix them with kubectl and a clear head.",
  cloud: "Provision real cloud infrastructure, wire up networking and access, and keep it observable and cheap.",
  "system-design": "Build the pieces of large systems yourself: caches, queues, replicas and load balancers, then watch them under load.",
  "ml-ai": "Take models from a notebook to a running service: data, training, serving and monitoring on real machines.",
  security: "Lock down machines and cloud accounts, then try to break in and see what you missed.",
  "go-python": "Write backend code that runs on real infrastructure, with the tooling, tests and deploys around it.",
  test: "Labs copied as-is from the poridhi-lab repository, for testing the lab workspace end to end.",
};

const descriptions: Partial<Record<string, string>> = {
  "mastering-aws-devops-s4": "The full DevOps path on AWS: Linux, Docker, Kubernetes, Terraform, CI/CD and observability, all on real accounts and real machines.",
  "kubernetes-aws-devops": "Go from containers to production Kubernetes on AWS: EKS, ingress, Helm, GitOps and autoscaling, with an AI exam after every module.",
  "forward-deployed-engineer": "Ship AI features at a customer site: LLM APIs, retrieval, evals, deploys and the debugging skills to keep them running.",
  "system-design-aws": "Build the systems you draw in interviews: caches, queues, sharded databases and load balancers on AWS, then load test them.",
  "mlops-with-cloud": "Train, track, serve and monitor models on cloud infrastructure with MLflow, containers and Kubernetes.",
  "container-networking": "How containers really talk: namespaces, veth pairs, bridges, NAT and DNS, built by hand before Docker does it for you.",
  "build-vxlan-overlays": "Stretch one network across many hosts. Build VXLAN tunnels by hand and see how overlay networks in Kubernetes work.",
  "mysql-scaling-proxysql": "Scale MySQL past one box: replicas, read/write splitting and connection pooling with ProxySQL, tested under load.",
  "monitoring-go-prometheus": "Instrument a Go service with Prometheus: counters, histograms, alerts and a Grafana dashboard you'd actually use.",
  "scalable-web-scraping": "Build a scraper that scales: async Python, queues, retries, proxies and storage, run as workers on real machines.",
};

const levels: Partial<Record<string, string>> = {
  "forward-deployed-engineer": "Intermediate",
  "system-design-aws": "Intermediate to advanced",
  "mlops-with-cloud": "Intermediate",
  "build-vxlan-overlays": "Advanced",
  "mysql-scaling-proxysql": "Intermediate",
  "monitoring-go-prometheus": "Intermediate",
  "scalable-web-scraping": "Intermediate",
};

/** Modules for the short groups, so their page reads true. Larger groups sample allModules. */
const t = (text: string, glow = "var(--c-accent)"): Thumb => ({ kind: "text", text, glow, alpha: 0.12 });
const shortModules: Partial<Record<string, Omit<PublicModule, "quiz" | "exam" | "interview">[]>> = {
  "build-vxlan-overlays": [{ slug: "vxlan-overlays", number: 1, name: "VXLAN Overlays by Hand", labs: 5, thumb: t("vxlan", "var(--c-success)") }],
  "mysql-scaling-proxysql": [{ slug: "proxysql", number: 1, name: "Replicas and ProxySQL", labs: 6, thumb: t("mysql", "#F29111") }],
  "monitoring-go-prometheus": [{ slug: "go-prometheus", number: 1, name: "Instrumenting Go With Prometheus", labs: 7, thumb: t("rate()", "#E6522C") }],
  "poridhi-lab-test": [{ slug: "test-labs", number: 1, name: "Poridhi Lab · Test labs", labs: 5, thumb: t("test") }],
  "scalable-web-scraping": [
    { slug: "async-scraping", number: 1, name: "Async Scraping in Python", labs: 8, thumb: { kind: "logos", logos: [{ key: "python", size: 40 }], glow: "#4B8BBE", alpha: 0.14 } },
    { slug: "scraping-workers", number: 2, name: "Queues, Workers and Retries", labs: 9, thumb: t("queue") },
  ],
};

/** Where to start sampling allModules for a topic, so the sample feels on-topic. */
const topicOffset: Record<Topic, number> = { linux: 0, containers: 1, kubernetes: 0, cloud: 0, "system-design": 11, "ml-ai": 1, security: 13, "go-python": 4, test: 0 };

export const SAMPLE_MODULES = 6;

export function findGroup(slug: string): LabGroup | undefined {
  return labGroups.find((g) => g.slug === slug);
}

export function topicLabel(topic: Topic) {
  return TOPICS.find((x) => x.value === topic)?.label ?? topic;
}

export function groupDescription(g: LabGroup) {
  return descriptions[g.slug] ?? topicBlurb[g.topic];
}

export function groupLevel(g: LabGroup) {
  return levels[g.slug] ?? (g.modules <= 4 ? "Beginner to intermediate" : "Beginner to advanced");
}

export function groupMeta(g: LabGroup) {
  return `${g.modules} ${g.modules === 1 ? "module" : "modules"} · ${g.labs} labs`;
}

/** Sample modules for the detail page (up to SAMPLE_MODULES). */
export function groupModules(g: LabGroup): PublicModule[] {
  const withTypes = (m: Omit<PublicModule, "quiz" | "exam" | "interview">): PublicModule => ({ ...m, quiz: m.labs >= 4, exam: true, interview: true });
  const custom = shortModules[g.slug];
  if (custom) return custom.map(withTypes);
  const own = allModules.find((m) => m.slug === g.slug);
  if (g.modules === 1 && own) return [withTypes({ ...own, number: 1 })];
  const count = Math.min(g.modules, SAMPLE_MODULES);
  const start = topicOffset[g.topic] % allModules.length;
  return Array.from({ length: count }, (_, i) => {
    const m = allModules[(start + i) % allModules.length];
    return withTypes({ slug: m.slug, number: i + 1, name: m.name, labs: m.labs, thumb: m.thumb });
  });
}
