"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { aiFile, cloudConsole, editorFiles, exposedPorts, pukuChat, pukuReplies, type Inline } from "@/data/lab";
import { CodeEditor, type Tok } from "../CodeEditor";
import { CopyIcon, useCopy } from "../CopyButton";
import { InlineText } from "../GuidePanel";
import { Terminal } from "../Terminal";
import { IconArrowUpRight, IconChevronDown, IconLock, IconSend, IconWarning, IconX, PukuLogo } from "../icons";

/* --------------------------- Footer status bar --------------------------- */

export function StatusBar({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex h-[28px] shrink-0 items-center justify-between gap-3 border-t border-line px-4 font-mono text-[11px] leading-[14px] text-ink-3">
      <span className="truncate">{left}</span>
      <span className="hidden truncate sm:inline">{right}</span>
    </div>
  );
}

/* ---------------------------- L05.06 Cloud console ---------------------------- */

export function CloudConsolePane() {
  const [reveal, setReveal] = useState(false);
  return (
    <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto bg-window">
      <div className="flex max-w-[860px] flex-col gap-[20px] px-4 py-6 sm:px-8 sm:py-[28px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-[10px]">
              <h2 className="text-[20px] leading-6 font-semibold text-ink">Cloud console</h2>
              <span className="rounded-[2px] border border-line px-2 py-[3px] font-mono text-[11px] leading-[14px] text-warning">{cloudConsole.provider}</span>
            </div>
            <p className="text-[13px] leading-4 text-ink-3">A sandbox account just for this lab. It&apos;s cleaned up when the session ends.</p>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-success/12 px-[10px] py-[6px] text-[12px] leading-4 text-success">
            <span className="size-[7px] animate-pulse-dot rounded-[4px] bg-success" />
            Credentials ready
          </span>
        </div>
        <div className="flex flex-col rounded-[2px] border border-line bg-card">
          {cloudConsole.rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
              <span className="w-[120px] shrink-0 text-[13px] leading-4 text-ink-3">{r.label}</span>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="min-w-0 flex-1 truncate font-mono text-[13px] leading-4 text-ink">{r.secret && reveal ? r.secret : r.value}</span>
                {r.hint && <span className="shrink-0 text-[12px] leading-4 text-warning">{r.hint}</span>}
                {r.secret && (
                  <button type="button" onClick={() => setReveal((v) => !v)} className="shrink-0 text-[12px] leading-4 text-ink-3 transition-colors hover:text-ink">
                    {reveal ? "Hide" : "Show"}
                  </button>
                )}
                {r.copy && <CopyIcon text={r.secret ?? r.value} label={`Copy ${r.label}`} />}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
            <span className="w-[120px] shrink-0 text-[13px] leading-4 text-ink-3">CLI keys</span>
            <span className="flex-1 text-[13px] leading-4 text-ink-2">
              Already set in your terminal. Try <code className="font-mono text-accent">aws sts get-caller-identity</code>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" className="group px-[14px] text-[14px]" onClick={() => window.open("https://aws.amazon.com/console/", "_blank", "noopener,noreferrer")}>
            Open console
            <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <IconArrowUpRight className="text-on-accent" />
            </span>
          </Button>
          <span className="text-[12px] leading-4 text-ink-3">Use a private window so it doesn&apos;t mix with your own cloud account.</span>
        </div>
        <div className="flex flex-col gap-[10px] pt-1">
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">WHAT THIS ACCOUNT CAN USE</span>
          <div className="flex flex-wrap gap-2">
            {cloudConsole.services.map((s, i) => (
              <motion.span key={s} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }} className="rounded-[2px] border border-line px-[10px] py-[5px] text-[12px] leading-4 text-ink-2 transition-colors hover:border-line-strong hover:text-ink">
                {s}
              </motion.span>
            ))}
          </div>
        </div>
        <div className="flex gap-[10px] rounded-[2px] border border-danger/28 bg-danger/7 px-[14px] py-3">
          <IconWarning className="text-danger mt-px" />
          <p className="text-[13px] leading-[19px] text-ink-2">This account is for lab work only and is monitored. Using it for personal storage or sharing it gets your access removed.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- L05.07 Editor · Files ---------------------------- */

export function EditorFilesPane() {
  const [open, setOpen] = useState<string[]>(["report.sh"]);
  const [active, setActive] = useState("report.sh");
  const [cursor, setCursor] = useState({ line: 5, col: 31 });
  const [folder, setFolder] = useState(true);
  const [panel, setPanel] = useState<"TERMINAL" | "PROBLEMS" | "OUTPUT">("TERMINAL");
  const file = editorFiles.find((f) => f.name === active) ?? editorFiles[1];

  const openFile = (name: string) => {
    setOpen((o) => (o.includes(name) ? o : [...o, name]));
    setActive(name);
    setCursor({ line: 0, col: 1 });
  };
  const closeFile = (name: string) => {
    const rest = open.filter((n) => n !== name);
    setOpen(rest);
    if (active === name) setActive(rest[rest.length - 1] ?? "");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        <aside aria-label="Explorer" className="hidden w-[200px] shrink-0 flex-col gap-[2px] border-r border-line bg-window px-2 py-[10px] md:flex">
          <div className="px-2 pt-1 pb-2 font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">EXPLORER</div>
          <button type="button" onClick={() => setFolder((v) => !v)} aria-expanded={folder} className="flex h-[26px] shrink-0 items-center gap-[6px] rounded-[2px] px-2 text-[13px] leading-4 text-ink hover:bg-raised">
            <motion.span animate={{ rotate: folder ? 0 : -90 }} className="flex">
              <IconChevronDown size={12} className="text-ink-3" />
            </motion.span>
            ubuntu
          </button>
          <AnimatePresence initial={false}>
            {folder &&
              editorFiles.map((f) => (
                <motion.button
                  key={f.name}
                  type="button"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 26 }}
                  exit={{ opacity: 0, height: 0 }}
                  onClick={() => openFile(f.name)}
                  className={cn("flex shrink-0 items-center gap-2 overflow-hidden rounded-[2px] pr-2 pl-[26px] text-left text-[13px] leading-4 transition-colors", active === f.name ? "bg-raised text-ink" : "text-ink-2 hover:bg-raised/60")}
                >
                  <span className={cn("w-3 font-mono text-[10px] leading-3", f.iconColor)}>{f.icon}</span>
                  {f.name}
                </motion.button>
              ))}
          </AnimatePresence>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="no-scrollbar flex h-[36px] shrink-0 overflow-x-auto border-b border-line">
            {open.map((n) => (
              <div key={n} className={cn("group flex shrink-0 items-center gap-2 border-r border-line px-[14px]", n === active ? "border-t border-t-accent bg-window" : "border-t border-t-transparent")}>
                <button type="button" onClick={() => setActive(n)} className={cn("text-[12px] leading-4", n === active ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
                  {n}
                </button>
                <button type="button" onClick={() => closeFile(n)} aria-label={`Close ${n}`} className="rounded-[2px] p-0.5 text-ink-3 hover:bg-pill hover:text-ink">
                  <IconX size={11} />
                </button>
              </div>
            ))}
            {/* mobile file picker */}
            <div className="flex items-center gap-1 px-2 md:hidden">
              {editorFiles
                .filter((f) => !open.includes(f.name))
                .map((f) => (
                  <button key={f.name} type="button" onClick={() => openFile(f.name)} className="rounded-[2px] px-2 py-1 text-[12px] text-ink-3 hover:bg-raised">
                    + {f.name}
                  </button>
                ))}
            </div>
          </div>
          {active ? (
            <CodeEditor key={active} lines={file.lines as Tok[][]} cursorLine={cursor.line} onCursor={(line, col) => setCursor({ line, col })} />
          ) : (
            <div className="flex flex-1 items-center justify-center text-[13px] text-ink-3">Open a file from the explorer</div>
          )}
          <div className="flex h-[170px] shrink-0 flex-col border-t border-line">
            <div role="tablist" className="flex gap-[18px] px-4 py-2">
              {(["TERMINAL", "PROBLEMS", "OUTPUT"] as const).map((p) => (
                <button key={p} role="tab" aria-selected={panel === p} onClick={() => setPanel(p)} className={cn("relative pb-1 text-[11px] leading-[14px] tracking-[0.04em] transition-colors", panel === p ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
                  {p}
                  {panel === p && <motion.span layoutId="editor-panel-tab" className="absolute inset-x-0 bottom-0 h-px bg-accent" />}
                </button>
              ))}
            </div>
            {panel === "TERMINAL" ? (
              <Terminal
                size="sm"
                script={[
                  { kind: "cmd", text: "bash report.sh" },
                  { kind: "out", text: "saved 3 names" },
                ]}
                commands={{ "bash report.sh": "saved 3 names", "cat names.txt": "web-1\nweb-2\nworker-1", ls: "instances.json  names.txt  report.sh" }}
              />
            ) : (
              <div className="px-4 py-[6px] text-[13px] leading-[21px] text-ink-3">{panel === "PROBLEMS" ? "No problems found in the workspace." : "[puku] language server ready · bash"}</div>
            )}
          </div>
        </div>
      </div>
      <StatusBar left={`${active || "—"} · ${file.lang} · Ln ${cursor.line + 1}, Col ${cursor.col}`} right="Saved" />
    </div>
  );
}

/* --------------------------- L05.08 Editor · AI assist --------------------------- */

type Msg = { from: "me" | "puku"; text: Inline[] };

export function EditorAiPane() {
  const [lines, setLines] = useState<Tok[][]>(aiFile.lines as Tok[][]);
  const [hint, setHint] = useState<"show" | "accepted" | "skipped">("show");
  const [msgs, setMsgs] = useState<Msg[]>(pukuChat);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [credits, setCredits] = useState(72);
  const replyIdx = useRef(0);
  const chat = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  const accept = () => {
    setLines((ls) => ls.map((l, i) => l.map((tk) => (tk.c === "g" ? { t: tk.t, c: i === 4 ? ("s" as const) : undefined } : tk))));
    setHint("accepted");
  };
  const skip = () => {
    setLines((ls) => ls.map((l) => l.filter((tk) => tk.c !== "g")));
    setHint("skipped");
  };

  useEffect(() => {
    if (hint !== "show") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!root.current?.offsetParent) return;
      if (e.key === "Tab") {
        e.preventDefault();
        accept();
      } else if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hint]);

  useEffect(() => {
    chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: "smooth" });
  }, [msgs, thinking]);

  const send = () => {
    const q = draft.trim();
    if (!q || thinking) return;
    setMsgs((m) => [...m, { from: "me", text: [q] }]);
    setDraft("");
    setThinking(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "puku", text: pukuReplies[replyIdx.current++ % pukuReplies.length] }]);
      setThinking(false);
      setCredits((c) => Math.max(0, c - 2));
    }, 1100);
  };

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col md:flex-row">
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex h-[36px] shrink-0 border-b border-line">
          <div className="flex items-center gap-2 border-t border-r border-t-accent border-r-line bg-window px-[14px] text-[12px] leading-4 text-ink">report.sh</div>
        </div>
        <CodeEditor lines={lines} cursorLine={4} />
        <AnimatePresence>
          {hint === "show" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mx-4 mb-4 flex flex-wrap items-center gap-[10px] self-start rounded-[2px] border border-line bg-card px-3 py-[10px] text-[12px] leading-4 text-ink-3"
            >
              <PukuLogo width={11} height={14} />
              <span>Puku suggests the rest of the line</span>
              <button type="button" onClick={accept} className="rounded-[2px] border border-line px-[6px] py-[2px] font-mono text-[11px] leading-[14px] text-ink transition-colors hover:border-accent hover:text-accent">
                Tab
              </button>
              <span>to accept</span>
              <button type="button" onClick={skip} className="rounded-[2px] border border-line px-[6px] py-[2px] font-mono text-[11px] leading-[14px] text-ink transition-colors hover:border-line-strong">
                Esc
              </button>
              <span>to skip</span>
            </motion.div>
          )}
          {hint !== "show" && (
            <motion.div key={hint} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-4 mb-4 self-start text-[12px] text-ink-3">
              {hint === "accepted" ? "Suggestion accepted." : "Suggestion skipped."}{" "}
              <button
                type="button"
                className="text-accent hover:underline"
                onClick={() => {
                  setLines(aiFile.lines as Tok[][]);
                  setHint("show");
                }}
              >
                Show again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <aside aria-label="Ask Puku" className="flex h-[300px] shrink-0 flex-col border-t border-line bg-window md:h-auto md:w-[300px] md:border-t-0 md:border-l">
        <div className="flex h-[36px] shrink-0 items-center justify-between border-b border-line px-[14px]">
          <span className="flex items-center gap-2 text-[12px] leading-4 text-ink">
            <PukuLogo width={11} height={14} />
            Puku
          </span>
          <span className="text-[12px] leading-4 text-ink-3 tabular-nums">Credits {credits}%</span>
        </div>
        <div ref={chat} data-lenis-prevent className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-[14px]">
          {msgs.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={m.from === "me" ? "max-w-[230px] self-end rounded-[2px] border border-line bg-raised px-[11px] py-[9px] text-[12px] leading-[18px] text-ink" : "text-[12px] leading-[19px] text-ink-2"}>
              <InlineText parts={m.text} codeClass="font-mono text-accent" />
            </motion.div>
          ))}
          {thinking && (
            <div className="flex gap-1" aria-label="Puku is typing">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </div>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="m-3 flex h-[36px] shrink-0 items-center gap-2 rounded-[2px] border border-line bg-card px-3 transition-colors focus-within:border-accent/60"
        >
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about this file…" aria-label="Ask Puku about this file" className="min-w-0 flex-1 bg-transparent text-[12px] text-ink placeholder:text-ink-3 focus:outline-none" />
          <button type="submit" disabled={!draft.trim()} aria-label="Send" className="text-ink-3 transition-colors enabled:hover:text-accent disabled:opacity-30">
            <IconSend color="currentColor" />
          </button>
        </form>
      </aside>
    </div>
  );
}

/* -------------------------- L05.10 Load balancer · Preview -------------------------- */

export function PreviewPane() {
  const { copied, copy } = useCopy();
  const [ports, setPorts] = useState(exposedPorts);
  const [port, setPort] = useState("");
  const url = "https://lab-7kq9-8080.poridhi.io";
  const expose = () => {
    const p = port.trim().replace(/^:/, "");
    if (!/^\d{2,5}$/.test(p) || ports.some((x) => x.port === `:${p}`)) return;
    setPorts((ps) => [...ps, { port: `:${p}`, ok: false, status: "Starting…" }]);
    setPort("");
    setTimeout(() => setPorts((ps) => ps.map((x) => (x.port === `:${p}` ? { ...x, ok: true, status: "200 OK" } : x))), 1400);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-line px-3 py-3 sm:gap-[10px] sm:px-4">
        <div className="flex h-[36px] min-w-0 flex-1 items-center gap-2 rounded-[2px] border border-line bg-card px-3">
          <IconLock size={13} className="text-success" />
          <span className="truncate font-mono text-[12px] leading-4 text-ink">{url}</span>
        </div>
        <motion.button whileTap={{ scale: 0.96 }} type="button" onClick={() => copy(url)} className={cn("flex h-[36px] shrink-0 items-center rounded-[2px] border px-3 text-[12px] leading-4 transition-colors", copied ? "border-success-line text-success" : "border-line text-ink hover:border-line-strong")}>
          {copied ? "Copied" : "Copy link"}
        </motion.button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="group hidden h-[36px] shrink-0 items-center gap-[6px] rounded-[2px] border border-line px-3 text-[12px] leading-4 text-ink transition-colors hover:border-line-strong xs:flex">
          Open
          <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <IconArrowUpRight size={12} className="text-ink" />
          </span>
        </a>
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div data-lenis-prevent className="flex min-h-[240px] flex-1 flex-col gap-[14px] overflow-y-auto bg-white px-6 py-8 sm:px-[40px] sm:py-[36px]">
          <h1 className="text-[24px] leading-[34px] font-bold text-[var(--c-terminal)] sm:text-[28px]">Welcome to nginx!</h1>
          <p className="text-[14px] leading-[22px] text-[var(--c-line-strong)]">If you see this page, the nginx web server is successfully installed and working. Further configuration is required.</p>
          <span className="text-[14px] leading-[18px] text-[var(--c-line-strong)] underline underline-offset-2">nginx.org</span>
        </div>
        <aside className="flex shrink-0 flex-col gap-[14px] border-t border-line bg-window p-[18px] md:w-[290px] md:border-t-0 md:border-l">
          <h3 className="text-[14px] leading-[18px] font-medium text-ink">Exposed ports</h3>
          <div className="flex flex-col overflow-hidden rounded-[2px] border border-line">
            <AnimatePresence initial={false}>
              {ports.map((p, i) => (
                <motion.div key={p.port} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={cn("flex items-center gap-[10px] px-[14px] py-3", i < ports.length - 1 && "border-b border-line")}>
                  <span className={cn("size-[6px] shrink-0 rounded-[3px]", p.ok ? "bg-success" : p.status === "Starting…" ? "animate-pulse bg-warning" : "bg-danger")} />
                  <span className="flex-1 font-mono text-[13px] leading-4 text-ink">{p.port}</span>
                  <span className={cn("text-[12px] leading-4", p.ok ? "text-success" : p.status === "Starting…" ? "text-warning" : "text-danger")}>{p.status}</span>
                  <button type="button" onClick={() => setPorts((ps) => ps.filter((x) => x.port !== p.port))} className="text-[12px] leading-4 text-ink-3 transition-colors hover:text-danger">
                    Stop
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {ports.length === 0 && <div className="px-[14px] py-3 text-[12px] text-ink-3">No ports exposed.</div>}
          </div>
          <label htmlFor="lb-port" className="text-[13px] leading-4 text-ink-3">
            Expose another port
          </label>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              expose();
            }}
          >
            <input id="lb-port" inputMode="numeric" value={port} onChange={(e) => setPort(e.target.value)} placeholder="5000" className="h-8 min-w-0 flex-1 rounded-[4px] border border-line bg-card px-3 font-mono text-[13px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none" />
            <Button variant="primary" type="submit" className="px-[14px]">
              Expose
            </Button>
          </form>
          <p className="text-[12px] leading-[18px] text-ink-3">Anyone with the link can open it while your session runs.</p>
        </aside>
      </div>
    </div>
  );
}
