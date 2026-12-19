/* A small simulated Ubuntu shell for the README-driven test labs. It only knows general commands
   (files, git, docker, gemini --version); it does not script any lab step. */

import type { TermLine } from "../lab";

export type ShellState = { cwd: string; dirs: Set<string>; files: Record<string, string>; repos: Set<string>; commits: number; ahead: number };

const HOME = "/home/ubuntu";

export function newShell(readme: string): ShellState {
  return { cwd: HOME, dirs: new Set([HOME]), files: { [`${HOME}/README.md`]: readme }, repos: new Set(), commits: 0, ahead: 0 };
}

const out = (text: string): TermLine => ({ kind: "out", text });
const err = (text: string): TermLine => ({ kind: "err", text });

function resolve(cwd: string, p: string) {
  if (!p || p === "~") return HOME;
  const parts = (p.startsWith("/") ? p : p.startsWith("~/") ? `${HOME}/${p.slice(2)}` : `${cwd}/${p}`).split("/");
  const stack: string[] = [];
  for (const s of parts) {
    if (!s || s === ".") continue;
    if (s === "..") stack.pop();
    else stack.push(s);
  }
  return `/${stack.join("/")}`;
}

/** "~" or "~/repo" for the prompt. */
export const shortPath = (cwd: string) => (cwd === HOME ? "~" : cwd.startsWith(`${HOME}/`) ? `~/${cwd.slice(HOME.length + 1)}` : cwd);

function children(s: ShellState, dir: string) {
  const names = new Set<string>();
  for (const d of s.dirs) if (d !== dir && d.startsWith(`${dir}/`)) names.add(d.slice(dir.length + 1).split("/")[0] + "/");
  for (const f of Object.keys(s.files)) if (f.startsWith(`${dir}/`) && !f.slice(dir.length + 1).includes("/")) names.add(f.slice(dir.length + 1));
  return [...names].sort();
}

function repoOf(s: ShellState, dir: string) {
  return [...s.repos].find((r) => dir === r || dir.startsWith(`${r}/`));
}

export const shellHelp = [
  "Simulated lab VM. Follow the guide on the left; these commands are understood here:",
  "  ls · cd · pwd · cat <file> · mkdir · touch · echo · whoami · clear",
  "  git --version · git clone <url> · git status · git add · git commit -m · git push · git config",
  "  docker --version · gemini --version",
  "  ↑/↓ for history",
].join("\n");

export function runShell(s: ShellState, raw: string): TermLine[] {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const [bin, ...args] = cmd.split(" ");
  const arg = args.join(" ");
  switch (bin) {
    case "help":
      return [out(shellHelp)];
    case "pwd":
      return [out(s.cwd)];
    case "whoami":
      return [out("ubuntu")];
    case "hostname":
      return [out("lab")];
    case "date":
      return [out(new Date().toUTCString().replace("GMT", "UTC"))];
    case "echo":
      return [out(arg.replace(/^["']|["']$/g, ""))];
    case "ls": {
      const target = resolve(s.cwd, args.filter((a) => !a.startsWith("-"))[0] ?? ".");
      if (!s.dirs.has(target)) return [err(`ls: cannot access '${args.filter((a) => !a.startsWith("-"))[0]}': No such file or directory`)];
      const all = args.some((a) => a.startsWith("-") && a.includes("a"));
      const list = children(s, target);
      return list.length || all ? [out([...(all ? ["./", "../"] : []), ...list].join("  "))] : [];
    }
    case "cd": {
      const target = resolve(s.cwd, args[0] ?? "~");
      if (!s.dirs.has(target)) return [err(`bash: cd: ${args[0]}: No such file or directory`)];
      s.cwd = target;
      return [];
    }
    case "mkdir": {
      for (const a of args.filter((a) => !a.startsWith("-"))) s.dirs.add(resolve(s.cwd, a));
      return [];
    }
    case "touch": {
      for (const a of args) {
        const f = resolve(s.cwd, a);
        if (!(f in s.files)) s.files[f] = "";
      }
      return [];
    }
    case "cat": {
      if (!args.length) return [];
      const lines: TermLine[] = [];
      for (const a of args) {
        const f = resolve(s.cwd, a);
        if (f in s.files) lines.push(out(s.files[f]));
        else if (s.dirs.has(f)) lines.push(err(`cat: ${a}: Is a directory`));
        else lines.push(err(`cat: ${a}: No such file or directory`));
      }
      return lines;
    }
    case "docker":
      if (args[0] === "--version" || args[0] === "-v") return [out("Docker version 27.3.1, build ce12230")];
      if (args[0] === "ps") return [out("CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES")];
      return [err(`docker: '${args[0] ?? ""}' is not available in this simulated VM. Try docker --version.`)];
    case "gemini":
      if (args[0] === "--version" || args[0] === "-v") return [out("0.21.0")];
      return [out("Gemini CLI needs a signed-in account. These labs do not need one.")];
    case "git":
      return git(s, args);
    case "sudo":
      return runShell(s, arg);
    default:
      return [err(`${bin}: command not found`)];
  }
}

function git(s: ShellState, args: string[]): TermLine[] {
  const [sub, ...rest] = args;
  const repo = repoOf(s, s.cwd);
  const notRepo = [err("fatal: not a git repository (or any of the parent directories): .git")];
  switch (sub) {
    case "--version":
    case "version":
      return [out("git version 2.34.1")];
    case "config":
      if (rest.includes("--list") || rest.includes("-l")) return [out("user.name=ubuntu\nuser.email=ubuntu@lab\ncore.editor=vim")];
      return [];
    case "clone": {
      const url = rest.find((a) => !a.startsWith("-"));
      if (!url) return [err("fatal: You must specify a repository to clone.")];
      const name = (rest.filter((a) => !a.startsWith("-"))[1] ?? url.split("/").pop() ?? "repo").replace(/\.git$/, "");
      const dir = resolve(s.cwd, name);
      if (s.dirs.has(dir)) return [err(`fatal: destination path '${name}' already exists and is not an empty directory.`)];
      s.dirs.add(dir);
      s.repos.add(dir);
      s.files[`${dir}/README.md`] = `# ${name}`;
      return [out(`Cloning into '${name}'...\nremote: Enumerating objects: 24, done.\nremote: Counting objects: 100% (24/24), done.\nremote: Compressing objects: 100% (17/17), done.\nremote: Total 24 (delta 3), reused 21 (delta 2), pack-reused 0\nReceiving objects: 100% (24/24), 18.40 KiB | 4.60 MiB/s, done.\nResolving deltas: 100% (3/3), done.`)];
    }
    case "init": {
      s.repos.add(s.cwd);
      return [out(`Initialized empty Git repository in ${s.cwd}/.git/`)];
    }
    case "status":
      if (!repo) return notRepo;
      return [out(`On branch main\nYour branch is ${s.ahead ? `ahead of 'origin/main' by ${s.ahead} commit${s.ahead > 1 ? "s" : ""}.\n  (use "git push" to publish your local commits)` : "up to date with 'origin/main'."}\n\nnothing to commit, working tree clean`)];
    case "add":
      return repo ? [] : notRepo;
    case "commit": {
      if (!repo) return notRepo;
      const m = /-m\s+["']?(.+?)["']?$/.exec(rest.join(" "))?.[1] ?? "update";
      s.commits++;
      s.ahead++;
      const hash = (0x1a2b3c4 + s.commits * 7919).toString(16).slice(0, 7);
      return [out(`[main ${hash}] ${m}\n 1 file changed, 12 insertions(+)`)];
    }
    case "push": {
      if (!repo) return notRepo;
      if (!s.ahead) return [out("Everything up-to-date")];
      const n = s.ahead;
      s.ahead = 0;
      return [out(`Enumerating objects: ${n * 4 + 1}, done.\nCounting objects: 100% (${n * 4 + 1}/${n * 4 + 1}), done.\nWriting objects: 100% (${n * 3}/${n * 3}), 1.92 KiB | 1.92 MiB/s, done.\nTotal ${n * 3} (delta 1), reused 0 (delta 0), pack-reused 0\nTo https://github.com/you/${repo.split("/").pop()}.git\n   4f1c2d9..8a7e3b1  main -> main`)];
    }
    case "log":
      if (!repo) return notRepo;
      return [out(s.commits ? `commit 8a7e3b1 (HEAD -> main)\nAuthor: ubuntu <ubuntu@lab>\n\n    your latest commit` : "commit 4f1c2d9 (HEAD -> main, origin/main)\nAuthor: you\n\n    Initial commit")];
    case "pull":
      return repo ? [out("Already up to date.")] : notRepo;
    case "remote":
      return repo ? [out(rest.includes("-v") ? `origin\thttps://github.com/you/${repo.split("/").pop()}.git (fetch)\norigin\thttps://github.com/you/${repo.split("/").pop()}.git (push)` : "origin")] : notRepo;
    default:
      return [err(`git: '${sub ?? ""}' is not a git command. See 'git --help'.`)];
  }
}
