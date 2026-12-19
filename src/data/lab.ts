/* Dummy data for the lab workspace (Paper page "06 · Lab flow · Dark", artboards L05.01 – L05.19). */

export type LabState =
  | "locked"
  | "ready"
  | "activating"
  | "terminal"
  | "new-tab"
  | "cloud-console"
  | "editor-files"
  | "editor-ai"
  | "expose"
  | "preview"
  | "cloud-tray"
  | "databases"
  | "machine"
  | "iam-token"
  | "session-ending"
  | "reconnecting"
  | "check-failed"
  | "passed"
  | "end-session";

export const labStates: { value: LabState; label: string }[] = [
  { value: "locked", label: "01 · Locked (no plan)" },
  { value: "ready", label: "02 · Ready to activate" },
  { value: "activating", label: "03 · Activating" },
  { value: "terminal", label: "04 · Terminal" },
  { value: "new-tab", label: "05 · New tab menu" },
  { value: "cloud-console", label: "06 · Cloud console" },
  { value: "editor-files", label: "07 · Puku editor · Files" },
  { value: "editor-ai", label: "08 · Puku editor · AI assist" },
  { value: "expose", label: "09 · Load balancer · Expose" },
  { value: "preview", label: "10 · Load balancer · Preview" },
  { value: "cloud-tray", label: "11 · Cloud tray" },
  { value: "databases", label: "12 · Databases" },
  { value: "machine", label: "13 · Machine details" },
  { value: "iam-token", label: "14 · IAM token" },
  { value: "session-ending", label: "15 · Session ending" },
  { value: "reconnecting", label: "16 · Connection lost" },
  { value: "check-failed", label: "17 · Check failed" },
  { value: "passed", label: "18 · Lab passed" },
  { value: "end-session", label: "19 · End session" },
];

export type Lab = {
  id: string;
  title: string;
  course: string;
  module: string;
  nextLab: string;
  checkpoint: string;
  price: string;
  machine: { os: string; spec: string; size: string; ip: string; privateIp: string; networkId: string; node: string; cpu: string; memory: string; storage: string };
  sessionTotalSec: number;
  sessionLeftSec: number;
  labHoursLeft: string;
  /** Which workspace behaviour to use. Defaults to the designed jq demo. */
  kind?: "jq" | "k8s" | "guide";
  moduleHref?: string;
  nextLabHref?: string;
  /** "2/11" in the Lab passed dialog. */
  labsInModule?: string;
  /** Number of checked tasks. */
  tasks?: number;
  level?: string;
  minutes?: number;
  /** Terminal host name (prompt shows ubuntu@<host>). */
  host?: string;
  activation?: { label: string; at: number }[];
  /** Faded terminal lines behind the Locked card. */
  ghost?: string[];
  /** Chips on the Ready card. */
  tools?: string[];
  /** README-driven lab: headings, checklist and image folder (guide text itself is passed separately). */
  guide?: import("./labs/poridhi-meta").PoridhiLabMeta;
};

export const labs: Record<string, Lab> = {
  "introduction-to-jq": {
    id: "introduction-to-jq",
    title: "Introduction To jq",
    course: "Linux For DevOps",
    module: "Shell basics",
    nextLab: "Introduction to Bash Scripting",
    checkpoint: "Shell basics",
    price: "৳25,000",
    machine: {
      os: "Ubuntu 22.04",
      spec: "Ubuntu 22.04 · 2 vCPU · 4 GB",
      size: "2 vCPU · 4 GB · 20 GB",
      ip: "10.0.4.12",
      privateIp: "100.80.193.90",
      networkId: "d66b8bfc-885d-4c1e-9a02",
      node: "lab-vm-1-f4a9",
      cpu: "2 cores",
      memory: "4 GB",
      storage: "20 GB",
    },
    sessionTotalSec: 2 * 3600,
    sessionLeftSec: 3600 + 24 * 60,
    labHoursLeft: "29h",
  },
};

/** The designed jq lab under another slug (legacy links). Use findLab() from "@/data/labs" to resolve slugs. */
export function getLab(id: string): Lab {
  return labs[id] ?? { ...labs["introduction-to-jq"], id };
}

/* ------------------------------- Lab guide -------------------------------- */

export type Inline = string | { code: string };
export type GuideBlock =
  | { type: "title"; text: string }
  | { type: "p"; text: Inline[] }
  | { type: "figure"; caption: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: Inline[][] }
  | { type: "code"; lang: string; code: string }
  | { type: "note"; label: string; text: string }
  | { type: "table"; head: [string, string]; rows: [string, string][] }
  | { type: "check" };

export const guide: GuideBlock[] = [
  { type: "title", text: "Introduction To jq" },
  { type: "p", text: ["This lab shows how to read, filter and reshape JSON on the command line with ", { code: "jq" }, ", using instance data the way a cloud CLI returns it."] },
  { type: "figure", caption: "Figure 1 · JSON in, filtered text and CSV out" },
  { type: "h2", text: "Prerequisites" },
  { type: "list", items: [["Basic shell commands (cd, ls, cat)"], ["A file called ", { code: "instances.json" }, " in your home folder"]] },
  { type: "h2", text: "1. Install jq" },
  { type: "p", text: ["Install it from the package manager and confirm the version."] },
  { type: "code", lang: "bash", code: "sudo apt-get install -y jq\njq --version" },
  { type: "h2", text: "2. Pick the running instances" },
  { type: "p", text: [{ code: "select()" }, " keeps only items that match. Save the names to a file so they can be checked."] },
  { type: "code", lang: "bash", code: "jq -r '.[] | select(.state==\"running\")\n  | .tags.Name' instances.json > names.txt" },
  { type: "note", label: "Note", text: "The -r flag prints raw strings, without quotes." },
  { type: "h2", text: "3. Useful filters" },
  { type: "table", head: ["Filter", "What it does"], rows: [[".[]", "Loop over an array"], ["select(f)", "Keep items where f is true"], ["@csv", "Format a row as CSV"]] },
  { type: "h2", text: "4. Export a CSV report" },
  { type: "p", text: ["Turn each instance into one row with ", { code: "@csv" }, ", then open the file in the Puku editor to check it."] },
  { type: "code", lang: "bash", code: "jq -r '.[] | [.id, .state, .tags.Name] | @csv' \\\n  instances.json > report.csv\ncat report.csv" },
  { type: "note", label: "Tip", text: "Run bash report.sh in the editor terminal to do both steps at once." },
  { type: "check" },
];

/* -------------------------------- Terminal -------------------------------- */

export type TermLine = { kind: "cmd"; text: string } | { kind: "out"; text: string } | { kind: "err"; text: string };

export const terminalScript: TermLine[] = [
  { kind: "cmd", text: "jq --version" },
  { kind: "out", text: "jq-1.7.1" },
  { kind: "cmd", text: "jq '.[0]' instances.json" },
  { kind: "out", text: '{\n  "id": "i-0a91f3c2",\n  "state": "running",\n  "tags": { "Name": "web-1" }\n}' },
  { kind: "cmd", text: "jq -r '.[] | select(.state==\"running\") | .tags.Name' instances.json" },
  { kind: "out", text: "web-1" },
  { kind: "out", text: "web-2" },
  { kind: "out", text: "worker-1" },
];

export const terminalCommands: Record<string, string> = {
  ls: "instances.json  report.sh  users.json",
  "ls -la": "total 24\ndrwxr-x--- 4 ubuntu ubuntu 4096 Dec 17 09:12 .\n-rw-r--r-- 1 ubuntu ubuntu  612 Dec 17 09:10 instances.json\n-rwxr-xr-x 1 ubuntu ubuntu  214 Dec 17 09:14 report.sh\n-rw-r--r-- 1 ubuntu ubuntu  388 Dec 17 09:10 users.json",
  whoami: "ubuntu",
  pwd: "/home/ubuntu",
  hostname: "lab-vm-1-f4a9",
  "jq --version": "jq-1.7.1",
  "uname -a": "Linux lab-vm-1-f4a9 6.5.0-1022-aws #22~22.04.1-Ubuntu SMP x86_64 GNU/Linux",
  date: "Thu Dec 17 09:24:51 UTC 2026",
  "cat instances.json":
    '[\n  { "id": "i-0a91f3c2", "state": "running", "tags": { "Name": "web-1" } },\n  { "id": "i-0b22c871", "state": "running", "tags": { "Name": "web-2" } },\n  { "id": "i-0c90aa13", "state": "stopped", "tags": { "Name": "db-old" } },\n  { "id": "i-0d11fe02", "state": "running", "tags": { "Name": "worker-1" } }\n]',
  "jq -r '.[] | select(.state==\"running\") | .tags.Name' instances.json": "web-1\nweb-2\nworker-1",
  "aws sts get-caller-identity": '{\n  "UserId": "AIDA4LAB7KQ9",\n  "Account": "412093388211",\n  "Arn": "arn:aws:iam::412093388211:user/lab-user-7kq9"\n}',
  help: "Demo shell. Try: ls, whoami, pwd, jq --version, cat instances.json, date, clear",
};

/* --------------------------------- Editor --------------------------------- */

/** Token colours from the design: k keyword (accent), s string (success), c comment (ink-3), o operator (warning), g ghost suggestion. */
export type Tok = { t: string; c?: "k" | "s" | "c" | "o" | "g" | "n" };
export type CodeFile = { name: string; icon: string; iconColor: string; lang: string; lines: Tok[][] };

export const editorFiles: CodeFile[] = [
  {
    name: "instances.json",
    icon: "{}",
    iconColor: "text-warning",
    lang: "JSON",
    lines: [
      [{ t: "[" }],
      [{ t: "  { " }, { t: '"id"', c: "k" }, { t: ": " }, { t: '"i-0a91f3c2"', c: "s" }, { t: ", " }, { t: '"state"', c: "k" }, { t: ": " }, { t: '"running"', c: "s" }, { t: " }," }],
      [{ t: "  { " }, { t: '"id"', c: "k" }, { t: ": " }, { t: '"i-0b22c871"', c: "s" }, { t: ", " }, { t: '"state"', c: "k" }, { t: ": " }, { t: '"running"', c: "s" }, { t: " }," }],
      [{ t: "  { " }, { t: '"id"', c: "k" }, { t: ": " }, { t: '"i-0c90aa13"', c: "s" }, { t: ", " }, { t: '"state"', c: "k" }, { t: ": " }, { t: '"stopped"', c: "s" }, { t: " }," }],
      [{ t: "  { " }, { t: '"id"', c: "k" }, { t: ": " }, { t: '"i-0d11fe02"', c: "s" }, { t: ", " }, { t: '"state"', c: "k" }, { t: ": " }, { t: '"running"', c: "s" }, { t: " }" }],
      [{ t: "]" }],
    ],
  },
  {
    name: "report.sh",
    icon: "$",
    iconColor: "text-success",
    lang: "Bash",
    lines: [
      [{ t: "#!/usr/bin/env bash", c: "c" }],
      [{ t: "set", c: "k" }, { t: " -euo pipefail" }],
      [],
      [{ t: "# names of running instances", c: "c" }],
      [{ t: "jq -r " }, { t: "'.[] | select(.state==\"running\") | .tags.Name'", c: "s" }, { t: " \\" }],
      [{ t: "  instances.json " }, { t: ">", c: "o" }, { t: " names.txt" }],
      [],
      [{ t: "echo", c: "k" }, { t: " " }, { t: '"saved $(wc -l < names.txt) names"', c: "s" }],
      [],
    ],
  },
  {
    name: "names.txt",
    icon: "≡",
    iconColor: "text-ink-3",
    lang: "Plain text",
    lines: [[{ t: "web-1" }], [{ t: "web-2" }], [{ t: "worker-1" }]],
  },
];

export const aiFile: CodeFile = {
  name: "report.sh",
  icon: "$",
  iconColor: "text-success",
  lang: "Bash",
  lines: [
    [{ t: "#!/usr/bin/env bash", c: "c" }],
    [{ t: "set", c: "k" }, { t: " -euo pipefail" }],
    [],
    [{ t: "# users older than 30 days", c: "c" }],
    [{ t: "jq -r " }, { t: "'.[] | select(.age_days > 30)", c: "s" }, { t: " | [.name, .email] | @csv'", c: "g" }],
    [{ t: "  users.json > report.csv", c: "g" }],
    [],
    [],
  ],
};

export const pukuChat: { from: "me" | "puku"; text: Inline[] }[] = [
  { from: "me", text: ["What does @csv do here?"] },
  { from: "puku", text: ["It turns each array, like ", { code: '["Rafi","r@x.io"]' }, ", into one CSV row with quotes and commas handled for you."] },
];

export const pukuReplies: Inline[][] = [
  ["Good question. ", { code: "select(.age_days > 30)" }, " keeps only users whose age_days is over 30, everything else is dropped before the CSV step."],
  ["Run it with ", { code: "bash report.sh" }, " in the terminal below. Then ", { code: "head report.csv" }, " shows the first rows."],
  ["Use ", { code: "-r" }, " so jq prints raw text. Without it each CSV row would be wrapped in quotes again."],
];

/* ------------------------------ Activation ------------------------------- */

export const activationSteps = [
  { label: "Machine reserved", at: 4 },
  { label: "Ubuntu booted", at: 9 },
  { label: "Installing Puku editor and jq", at: 15 },
  { label: "Connecting terminal and cloud access", at: 19 },
];

/* ------------------------------ Cloud console ------------------------------ */

export const cloudConsole = {
  provider: "AWS",
  rows: [
    { label: "Region", value: "ap-southeast-1 · Singapore", hint: "Stay in this region" },
    { label: "Sign-in URL", value: "https://poridhi-lab-7kq9.signin.aws", copy: true },
    { label: "Username", value: "lab-user-7kq9", copy: true },
    { label: "Password", value: "••••••••••••••", copy: true, secret: "Lab-7kq9-Sandbox!" },
  ],
  services: ["VPC", "Subnets", "Route tables", "Internet & NAT gateways", "Network ACLs", "Security groups", "Elastic IPs", "EC2", "EBS volumes & snapshots", "Auto Scaling", "S3"],
};

/* -------------------------------- Databases -------------------------------- */

export type DbKind = "mongodb" | "redis" | "postgresql";
export const databases: { id: DbKind; name: string; version: string; desc: string; status: "idle" | "running" | "starting" }[] = [
  { id: "mongodb", name: "MongoDB", version: "8.0.17", desc: "Document database", status: "idle" },
  { id: "redis", name: "Redis", version: "7.0.15", desc: "In-memory key-value store", status: "running" },
  { id: "postgresql", name: "PostgreSQL", version: "16.10", desc: "Relational database", status: "starting" },
];

export const exposedPorts = [
  { port: ":8080", ok: true, status: "200 OK" },
  { port: ":3000", ok: false, status: "No app" },
];

export const checks = [
  { label: "jq filters running instances", detail: "3 names found", ok: true },
  { label: "Names saved to names.txt", detail: "names.txt not found in /home/ubuntu", ok: false },
];
