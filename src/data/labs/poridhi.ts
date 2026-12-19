/* Workspace data for the "Poridhi Lab (test)" labs (github.com/mdtareqhasan/poridhi-lab, copied verbatim). */

import type { Lab } from "../lab";
import { TEST_MODULE_HREF } from "../labgroups";
import { k8sLabExtras } from "./k8s-pod";
import { poridhiLabs, type PoridhiLabMeta } from "./poridhi-meta";

const machine: Lab["machine"] = {
  os: "Ubuntu 22.04",
  spec: "Ubuntu 22.04 · Docker · 2 vCPU · 4 GB",
  size: "2 vCPU · 4 GB · 30 GB",
  ip: "10.0.7.14",
  privateIp: "100.80.193.140",
  networkId: "3b8f61d0-2c4e-4a7a-9f15",
  node: "poridhi-vm-1-5c2e",
  cpu: "2 cores",
  memory: "4 GB",
  storage: "30 GB",
};

function toLab(m: PoridhiLabMeta, i: number): Lab {
  const next = poridhiLabs[i + 1];
  const base: Lab = {
    id: m.slug,
    kind: "guide",
    title: m.title,
    course: "Poridhi Lab · Test labs",
    module: "Poridhi Lab · Test labs",
    moduleHref: TEST_MODULE_HREF,
    nextLab: next ? next.title : "Back to the module",
    nextLabHref: next ? `/lab/${next.slug}?state=ready` : TEST_MODULE_HREF,
    checkpoint: "Poridhi Lab (test)",
    labsInModule: `${i + 1}/${poridhiLabs.length}`,
    tasks: m.kind === "k8s" ? 4 : m.checklist.length,
    price: "৳25,000",
    level: m.level,
    minutes: m.minutes,
    host: "lab",
    machine,
    sessionTotalSec: 2 * 3600,
    sessionLeftSec: 2 * 3600 - 6 * 60,
    labHoursLeft: "40h",
    activation: [
      { label: "Machine reserved", at: 4 },
      { label: "Ubuntu booted", at: 9 },
      { label: "Installing Docker, Git and the Puku editor", at: 15 },
      { label: "Connecting terminal", at: 19 },
    ],
    ghost: ["ubuntu@lab:~$ git --version", "git version 2.34.1", "ubuntu@lab:~$ docker --version", "Docker version 27.3.1, build ce12230", "ubuntu@lab:~$ █"],
    tools: ["Terminal", "Puku editor", "Docker", "Git"],
    guide: m,
  };
  return m.kind === "k8s" ? { ...base, ...k8sLabExtras } : base;
}

export const poridhiWorkspaceLabs: Lab[] = poridhiLabs.map(toLab);
