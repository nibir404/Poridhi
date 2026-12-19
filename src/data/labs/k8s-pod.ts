/* Lab: Creating and Executing Commands in a Kubernetes Pod (Kubernetes · Lab 01).
   Guide: content/poridhi-lab/labs/kubernetes/01-create-and-execute-commands-in-a-pod/README.md (via scripts/gen-poridhi-labs.mjs).
   The terminal is simulated in the browser; everything the checks read comes from this state. */

import type { Lab, TermLine } from "../lab";

export const K8S_POD_SLUG = "create-and-execute-commands-in-a-pod";

/** Kubernetes-specific workspace data; the shared fields (title, module, next lab…) come from ./poridhi. */
export const k8sLabExtras: Partial<Lab> = {
  kind: "k8s",
  host: "k8s-lab",
  machine: {
    os: "Ubuntu 22.04",
    spec: "Ubuntu 22.04 · kubeadm 1.31 · 2 vCPU · 4 GB",
    size: "2 vCPU · 4 GB · 30 GB",
    ip: "10.0.6.21",
    privateIp: "100.80.193.112",
    networkId: "7c1e02aa-41f9-4b7d-8d1e",
    node: "k8s-lab-cp-2b71",
    cpu: "2 cores",
    memory: "4 GB",
    storage: "30 GB",
  },
  activation: [
    { label: "Machine reserved", at: 4 },
    { label: "Ubuntu booted", at: 9 },
    { label: "Starting a 2-node Kubernetes cluster", at: 15 },
    { label: "Connecting terminal and kubectl", at: 19 },
  ],
  ghost: ["ubuntu@k8s-lab:~$ kubectl get nodes", "controlplane   Ready    control-plane   3d    v1.31.4", "ubuntu@k8s-lab:~$ kubectl run my-nginx --image=nginx:latest", "pod/my-nginx created", "ubuntu@k8s-lab:~$ █"],
  tools: ["Terminal", "Puku editor", "kubectl 1.31", "2-node cluster"],
};

/* --------------------------------- Simulation -------------------------------- */

/** ContainerCreating lasts this long after a Pod is created. */
export const CREATING_MS = 5000;
const POD = "my-nginx";
const NGINX_VERSION = "nginx/1.27.3";

type Pod = { name: string; createdAt: number; ip: string };
export type ShellKind = "sh" | "bash";
export type K8sSim = {
  pods: Record<string, Pod>;
  yaml: boolean;
  /** Ever opened an interactive shell in my-nginx. */
  shellOpened: boolean;
  /** Ever ran nginx -v inside my-nginx. */
  nginxV: boolean;
  podSeq: number;
};

export const newK8sSim = (): K8sSim => ({ pods: {}, yaml: false, shellOpened: false, nginxV: false, podSeq: 7 });

export const k8sManifest = `apiVersion: v1
kind: Pod
metadata:
  name: my-nginx
spec:
  containers:
  - name: nginx
    image: nginx:latest
    ports:
    - containerPort: 80`;

export const k8sIntro: TermLine[] = [
  { kind: "cmd", text: "kubectl get nodes" },
  { kind: "out", text: "NAME           STATUS   ROLES           AGE   VERSION\ncontrolplane   Ready    control-plane   3d    v1.31.4\nnode01         Ready    <none>          3d    v1.31.4" },
  { kind: "cmd", text: "kubectl get pods" },
  { kind: "out", text: "No resources found in default namespace." },
];

const out = (text: string): TermLine => ({ kind: "out", text });
const err = (text: string): TermLine => ({ kind: "err", text });

/** kubectl-style age: 45s, 3m12s, 14m, 2h10m. */
export function kAge(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 120) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 10) return `${m}m${s % 60}s`;
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h${m % 60}m`;
}

export function podPhase(sim: K8sSim, name: string, now: number): "none" | "creating" | "running" {
  const p = sim.pods[name];
  if (!p) return "none";
  return now - p.createdAt < CREATING_MS ? "creating" : "running";
}

const pad = (s: string, n: number) => s.padEnd(n);

/** kubectl's column layout: each column is as wide as its longest cell plus 3 spaces. */
function table(rows: string[][]) {
  const w = rows[0].map((_, c) => Math.max(...rows.map((r) => r[c].length)) + 3);
  return rows.map((r) => r.map((cell, c) => (c === r.length - 1 ? cell : pad(cell, w[c]))).join("")).join("\n");
}

function podCells(sim: K8sSim, p: Pod, now: number, wide: boolean, prefix = "") {
  const running = podPhase(sim, p.name, now) === "running";
  const cells = [prefix + p.name, running ? "1/1" : "0/1", running ? "Running" : "ContainerCreating", "0", kAge(now - p.createdAt)];
  return wide ? [...cells, running ? p.ip : "<none>", "node01", "<none>", "<none>"] : cells;
}

function getPods(sim: K8sSim, now: number, name: string | undefined, wide: boolean, prefix = ""): TermLine[] {
  const list = name ? [sim.pods[name]].filter(Boolean) : Object.values(sim.pods);
  if (name && !list.length) return [err(`Error from server (NotFound): pods "${name}" not found`)];
  if (!list.length) return [out("No resources found in default namespace.")];
  const head = ["NAME", "READY", "STATUS", "RESTARTS", "AGE", ...(wide ? ["IP", "NODE", "NOMINATED NODE", "READINESS GATES"] : [])];
  return [out(table([head, ...list.map((p) => podCells(sim, p, now, wide, prefix))]))];
}

function describe(sim: K8sSim, name: string, now: number): TermLine[] {
  const p = sim.pods[name];
  if (!p) return [err(`Error from server (NotFound): pods "${name}" not found`)];
  const running = podPhase(sim, name, now) === "running";
  const age = kAge(now - p.createdAt);
  return [
    out(
      [
        `Name:             ${p.name}`,
        "Namespace:        default",
        "Priority:         0",
        "Service Account:  default",
        "Node:             node01/172.30.2.2",
        `Labels:           run=${p.name}`,
        `Status:           ${running ? "Running" : "Pending"}`,
        `IP:               ${running ? p.ip : ""}`,
        "Containers:",
        "  nginx:",
        "    Image:          nginx:latest",
        "    Port:           80/TCP",
        `    State:          ${running ? "Running" : "Waiting"}`,
        running ? "      Started:      just now" : "      Reason:       ContainerCreating",
        `    Ready:          ${running ? "True" : "False"}`,
        "    Restart Count:  0",
        "Conditions:",
        "  Type              Status",
        `  Ready             ${running ? "True" : "False"}`,
        `  ContainersReady   ${running ? "True" : "False"}`,
        "Events:",
        "  Type    Reason     Age   From               Message",
        "  ----    ------     ----  ----               -------",
        `  Normal  Scheduled  ${pad(age, 6)}default-scheduler  Successfully assigned default/${p.name} to node01`,
        `  Normal  Pulling    ${pad(age, 6)}kubelet            Pulling image "nginx:latest"`,
        ...(running
          ? [
              `  Normal  Pulled     ${pad(age, 6)}kubelet            Successfully pulled image "nginx:latest" in 3.912s`,
              `  Normal  Created    ${pad(age, 6)}kubelet            Created container nginx`,
              `  Normal  Started    ${pad(age, 6)}kubelet            Started container nginx`,
            ]
          : []),
      ].join("\n"),
    ),
  ];
}

function createPod(sim: K8sSim, name: string, now: number) {
  sim.pods[name] = { name, createdAt: now, ip: `10.244.1.${sim.podSeq++}` };
}

export const k8sHelp = [
  "This lab's machine has kubectl pointed at a 2-node cluster. Commands you'll use:",
  "  kubectl run my-nginx --image=nginx:latest --restart=Never --port=80",
  "  vim my-pod.yaml            write the Pod manifest",
  "  cat my-pod.yaml",
  "  kubectl apply -f my-pod.yaml",
  "  kubectl get pod            (also: get pods -o wide, get nodes)",
  "  kubectl describe pod my-nginx",
  "  kubectl logs my-nginx",
  "  kubectl exec -it my-nginx -- /bin/sh",
  "  kubectl delete pod my-nginx",
  "  clear · ↑/↓ for history",
].join("\n");

export type HostResult = { lines: TermLine[]; shell?: { pod: string; kind: ShellKind } };

/** Run a command on the lab VM (ubuntu@k8s-lab). Mutates `sim`. */
export function runK8sHost(sim: K8sSim, raw: string, now: number): HostResult {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const words = cmd.split(" ");
  const [bin, ...rest] = words;
  const r = (...lines: TermLine[]): HostResult => ({ lines });

  switch (bin) {
    case "help":
      return r(out(k8sHelp));
    case "ls":
      if (rest.some((a) => a.startsWith("-l"))) return r(out(sim.yaml ? "total 4\n-rw-rw-r-- 1 ubuntu ubuntu 158 Dec 19 09:31 my-pod.yaml" : "total 0"));
      return r(...(sim.yaml ? [out("my-pod.yaml")] : []));
    case "pwd":
      return r(out("/home/ubuntu"));
    case "whoami":
      return r(out("ubuntu"));
    case "hostname":
      return r(out("k8s-lab"));
    case "cd":
      return r();
    case "echo":
      return r(out(rest.join(" ").replace(/^["']|["']$/g, "")));
    case "vim":
    case "vi":
    case "nano": {
      const file = rest[0];
      if (!file) return r(out(`(${bin} needs a file name, e.g. ${bin} my-pod.yaml)`));
      if (file !== "my-pod.yaml") return r(out(`"${file}" [New] 0L, 0B written`), out("Tip: this lab uses my-pod.yaml"));
      const existed = sim.yaml;
      sim.yaml = true;
      return r(out(`"my-pod.yaml" ${existed ? "" : "[New] "}11L, 158B written`), out("Saved the Pod manifest from the guide into my-pod.yaml. Open it in the Puku editor tab to read it."));
    }
    case "cat":
      if (rest[0] === "my-pod.yaml") return sim.yaml ? r(out(k8sManifest)) : r(err("cat: my-pod.yaml: No such file or directory"));
      return r(err(`cat: ${rest[0] ?? ""}: No such file or directory`));
    case "kubectl":
    case "k":
      return runKubectl(sim, rest, now);
    default:
      return r(err(`${bin}: command not found`));
  }
}

function flag(args: string[], name: string) {
  const i = args.findIndex((a) => a === name || a.startsWith(`${name}=`));
  if (i < 0) return undefined;
  const a = args[i];
  return a.includes("=") ? a.slice(a.indexOf("=") + 1) : (args[i + 1] ?? "");
}

function runKubectl(sim: K8sSim, args: string[], now: number): HostResult {
  const r = (...lines: TermLine[]): HostResult => ({ lines });
  const [sub, ...rest] = args;
  const positional = rest.filter((a, i) => !a.startsWith("-") && !(i > 0 && /^-[a-z]$/.test(rest[i - 1])));
  const wide = flag(rest, "-o") === "wide" || flag(rest, "--output") === "wide";

  switch (sub) {
    case undefined:
      return r(out("kubectl controls the Kubernetes cluster manager.\n\nBasic Commands: create, run, get, describe, delete, apply, exec, logs\n\nUsage:\n  kubectl [flags] [options]\n\nType help to see the commands used in this lab."));
    case "version":
      return r(out("Client Version: v1.31.4\nKustomize Version: v5.4.2\nServer Version: v1.31.4"));
    case "cluster-info":
      return r(out("Kubernetes control plane is running at https://172.30.1.2:6443\nCoreDNS is running at https://172.30.1.2:6443/api/v1/namespaces/kube-system/services/kube-dns:dns/proxy"));
    case "get": {
      const [res, name] = positional;
      if (!res) return r(err('You must specify the type of resource to get. Use "kubectl api-resources" for a complete list of supported resources.'));
      if (["pod", "pods", "po"].includes(res)) return r(...getPods(sim, now, name, wide));
      if (["node", "nodes", "no"].includes(res))
        return r(
          out(
            wide
              ? "NAME           STATUS   ROLES           AGE   VERSION   INTERNAL-IP\ncontrolplane   Ready    control-plane   3d    v1.31.4   172.30.1.2\nnode01         Ready    <none>          3d    v1.31.4   172.30.2.2"
              : "NAME           STATUS   ROLES           AGE   VERSION\ncontrolplane   Ready    control-plane   3d    v1.31.4\nnode01         Ready    <none>          3d    v1.31.4",
          ),
        );
      if (["svc", "service", "services"].includes(res)) return r(out("NAME         TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)   AGE\nkubernetes   ClusterIP   10.96.0.1    <none>        443/TCP   3d"));
      if (["ns", "namespace", "namespaces"].includes(res)) return r(out("NAME              STATUS   AGE\ndefault           Active   3d\nkube-node-lease   Active   3d\nkube-public       Active   3d\nkube-system       Active   3d"));
      if (["deploy", "deployment", "deployments", "rs", "replicaset", "replicasets"].includes(res)) return r(out("No resources found in default namespace."));
      if (res === "all") {
        const svc = "NAME                 TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)   AGE\nservice/kubernetes   ClusterIP   10.96.0.1    <none>        443/TCP   3d";
        if (!Object.keys(sim.pods).length) return r(out(svc));
        return r(out(`${getPods(sim, now, undefined, false, "pod/")[0].text}\n\n${svc}`));
      }
      return r(err(`error: the server doesn't have a resource type "${res}"`));
    }
    case "run": {
      const name = positional[0];
      if (!name) return r(err("error: NAME is required for run"));
      const image = flag(rest, "--image");
      if (!image) return r(err('error: required flag(s) "image" not set'));
      if (sim.pods[name]) return r(err(`Error from server (AlreadyExists): pods "${name}" already exists`));
      createPod(sim, name, now);
      return r(out(`pod/${name} created`));
    }
    case "apply":
    case "create": {
      const f = flag(rest, "-f") ?? flag(rest, "--filename");
      if (f === undefined) return r(err(sub === "apply" ? "error: must specify one of -f and -k" : "error: must specify one of -f and -k"));
      if (f !== "my-pod.yaml") return r(err(`error: the path "${f}" does not exist`));
      if (!sim.yaml) return r(err('error: the path "my-pod.yaml" does not exist'));
      if (sim.pods[POD]) return sub === "apply" ? r(out(`pod/${POD} unchanged`)) : r(err(`Error from server (AlreadyExists): error when creating "my-pod.yaml": pods "${POD}" already exists`));
      createPod(sim, POD, now);
      return r(out(`pod/${POD} created`));
    }
    case "describe": {
      const [res, name] = positional;
      if (!res || !["pod", "pods", "po"].includes(res.split("/")[0])) return r(err("error: this lab's cluster only has Pods to describe. Try: kubectl describe pod my-nginx"));
      const n = res.includes("/") ? res.split("/")[1] : name;
      if (!n) return r(...Object.values(sim.pods).flatMap((p) => describe(sim, p.name, now)), ...(Object.keys(sim.pods).length ? [] : [out("No resources found in default namespace.")]));
      return r(...describe(sim, n, now));
    }
    case "logs": {
      const name = positional[0];
      if (!name) return r(err("error: expected 'logs [-f] [-p] (POD | TYPE/NAME) [-c CONTAINER]'."));
      const ph = podPhase(sim, name, now);
      if (ph === "none") return r(err(`Error from server (NotFound): pods "${name}" not found`));
      if (ph === "creating") return r(err(`Error from server (BadRequest): container "nginx" in pod "${name}" is waiting to start: ContainerCreating`));
      return r(
        out(
          "/docker-entrypoint.sh: Configuration complete; ready for start up\n2026/12/19 09:31:44 [notice] 1#1: using the \"epoll\" event method\n2026/12/19 09:31:44 [notice] 1#1: nginx/1.27.3\n2026/12/19 09:31:44 [notice] 1#1: start worker processes\n2026/12/19 09:31:44 [notice] 1#1: start worker process 29\n2026/12/19 09:31:44 [notice] 1#1: start worker process 30",
        ),
      );
    }
    case "delete": {
      const f = flag(rest, "-f");
      let name: string | undefined;
      if (f !== undefined) {
        if (f !== "my-pod.yaml" || !sim.yaml) return r(err(`error: the path "${f}" does not exist`));
        name = POD;
      } else {
        const [res, n] = positional;
        if (!res || !["pod", "pods", "po"].includes(res.split("/")[0])) return r(err("error: resource(s) were provided, but no name was specified"));
        name = res.includes("/") ? res.split("/")[1] : n;
      }
      if (!name) return r(err("error: resource(s) were provided, but no name was specified"));
      if (!sim.pods[name]) return r(err(`Error from server (NotFound): pods "${name}" not found`));
      delete sim.pods[name];
      return r(out(`pod "${name}" deleted`));
    }
    case "exec": {
      const dd = rest.indexOf("--");
      const before = dd < 0 ? rest : rest.slice(0, dd);
      const command = dd < 0 ? [] : rest.slice(dd + 1);
      const name = before.filter((a) => !a.startsWith("-"))[0];
      if (!name) return r(err("error: pod, type/name or --filename must be specified"));
      if (!command.length) return r(err("error: you must specify at least one command for the container"));
      const ph = podPhase(sim, name, now);
      if (ph === "none") return r(err(`Error from server (NotFound): pods "${name}" not found`));
      if (ph === "creating") return r(err(`error: unable to upgrade connection: container not found ("nginx")`));
      const c = command.join(" ");
      if (["/bin/sh", "sh", "/bin/bash", "bash"].includes(c)) {
        const interactive = before.some((a) => a === "-it" || a === "-ti" || a === "-i" || a === "--stdin");
        if (!interactive) return r();
        if (name === POD) sim.shellOpened = true;
        return { lines: [], shell: { pod: name, kind: c.endsWith("bash") ? "bash" : "sh" } };
      }
      return r(...runK8sShell(sim, c, name, "sh").lines);
    }
    case "api-resources":
      return r(out("NAME          SHORTNAMES   APIVERSION   NAMESPACED   KIND\nnodes         no           v1           false        Node\npods          po           v1           true         Pod\nservices      svc          v1           true         Service\ndeployments   deploy       apps/v1      true         Deployment"));
    default:
      return r(err(`error: unknown command "${sub}" for "kubectl"\nRun 'kubectl --help' for usage.`));
  }
}

const nginxConf = `user  nginx;
worker_processes  auto;

error_log  /var/log/nginx/error.log notice;
pid        /var/run/nginx.pid;

events {
    worker_connections  1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    access_log  /var/log/nginx/access.log  main;

    sendfile        on;
    keepalive_timeout  65;

    include /etc/nginx/conf.d/*.conf;
}`;

export type ShellResult = { lines: TermLine[]; exit?: boolean };

/** Run a command inside the container shell (root@my-nginx:/#). */
export function runK8sShell(sim: K8sSim, raw: string, pod: string, kind: ShellKind): ShellResult {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const [bin, ...rest] = cmd.split(" ");
  const arg = rest.join(" ");
  const r = (...lines: TermLine[]): ShellResult => ({ lines });
  const notFound = () => r(err(kind === "bash" ? `bash: ${bin}: command not found` : `/bin/sh: 1: ${bin}: not found`));

  switch (bin) {
    case "exit":
    case "logout":
      return { lines: kind === "bash" ? [out("exit")] : [], exit: true };
    case "nginx":
      if (rest[0] === "-v" || rest[0] === "-V") {
        if (pod === POD) sim.nginxV = true;
        return r(out(`nginx version: ${NGINX_VERSION}`));
      }
      if (rest[0] === "-t") return r(out("nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful"));
      return r(err('nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)'));
    case "ls": {
      const path = rest.filter((a) => !a.startsWith("-"))[0] ?? "/";
      const p = path.replace(/\/+$/, "") || "/";
      if (p === "/" || p === ".") return r(out("bin   dev                  docker-entrypoint.sh  home  lib64  mnt  proc  run   srv  tmp  var\nboot  docker-entrypoint.d  etc                   lib   media  opt  root  sbin  sys  usr"));
      if (p === "/etc/nginx") return r(out("conf.d  fastcgi_params  mime.types  modules  nginx.conf  scgi_params  uwsgi_params"));
      if (p === "/etc/nginx/conf.d") return r(out("default.conf"));
      if (p === "/usr/share/nginx/html") return r(out("50x.html  index.html"));
      return r(err(`ls: cannot access '${path}': No such file or directory`));
    }
    case "ps":
      return r(
        out(
          "USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nroot           1  0.0  0.1  11404  7424 ?        Ss   09:31   0:00 nginx: master process nginx -g daemon off;\nnginx         29  0.0  0.0  11868  2836 ?        S    09:31   0:00 nginx: worker process\nnginx         30  0.0  0.0  11868  2836 ?        S    09:31   0:00 nginx: worker process\nroot          31  0.0  0.0   2576   924 pts/0    Ss   09:33   0:00 /bin/" +
            kind +
            "\nroot          38  0.0  0.0   8104  4088 pts/0    R+   09:33   0:00 ps aux",
        ),
      );
    case "cat":
      if (arg === "/etc/nginx/nginx.conf") return r(out(nginxConf));
      if (arg === "/etc/nginx/conf.d/default.conf") return r(out("server {\n    listen       80;\n    server_name  localhost;\n\n    location / {\n        root   /usr/share/nginx/html;\n        index  index.html index.htm;\n    }\n}"));
      if (arg === "/etc/os-release") return r(out('PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\nNAME="Debian GNU/Linux"\nVERSION_ID="12"\nVERSION="12 (bookworm)"\nID=debian'));
      if (arg === "/etc/hostname") return r(out(pod));
      return r(err(`cat: ${arg}: No such file or directory`));
    case "curl":
      if (/localhost|127\.0\.0\.1/.test(arg)) return r(out("<!DOCTYPE html>\n<html>\n<head>\n<title>Welcome to nginx!</title>\n</head>\n<body>\n<h1>Welcome to nginx!</h1>\n<p>If you see this page, the nginx web server is successfully installed and working.</p>\n</body>\n</html>"));
      return r(err(`curl: (6) Could not resolve host: ${arg || "(none)"}`));
    case "whoami":
      return r(out("root"));
    case "hostname":
      return r(out(pod));
    case "pwd":
      return r(out("/"));
    case "cd":
    case "":
      return r();
    case "echo":
      return r(out(arg.replace(/^["']|["']$/g, "")));
    case "uname":
      return r(out(rest.includes("-a") ? `Linux ${pod} 6.5.0-1022-aws #22~22.04.1-Ubuntu SMP x86_64 GNU/Linux` : "Linux"));
    case "help":
      return r(out("You're inside the nginx container. Try: nginx -v · ls · ps aux · ls /etc/nginx/ · cat /etc/nginx/nginx.conf · exit"));
    default:
      return notFound();
  }
}

export type CheckItem = { label: string; detail: string; ok: boolean };

/** "Check my work": computed from the simulated cluster, never faked. */
export function evaluateK8s(sim: K8sSim, now: number): CheckItem[] {
  const ph = podPhase(sim, POD, now);
  const p = sim.pods[POD];
  return [
    { label: "Pod my-nginx exists", ok: ph !== "none", detail: ph !== "none" ? "pod/my-nginx in namespace default" : 'pods "my-nginx" not found' },
    {
      label: "Pod is Running 1/1",
      ok: ph === "running",
      detail: ph === "running" ? `Running · 1/1 · ${kAge(now - p.createdAt)}` : ph === "creating" ? "ContainerCreating · 0/1 — check again in a few seconds" : "No Pod to check yet",
    },
    { label: "You opened a shell in the Pod with kubectl exec", ok: sim.shellOpened, detail: sim.shellOpened ? "kubectl exec -it my-nginx -- /bin/sh" : "No exec session into my-nginx yet" },
    { label: "You ran nginx -v inside the container", ok: sim.nginxV, detail: sim.nginxV ? `nginx version: ${NGINX_VERSION}` : "nginx -v not run inside my-nginx" },
  ];
}
