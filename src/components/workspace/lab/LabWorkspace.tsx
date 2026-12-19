"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { useToast } from "@/components/feedback/Toaster";
import { Button, Segmented } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getLab, guide, terminalCommands, terminalScript, type Lab, type LabState } from "@/data/lab";
import { findLab } from "@/data/labs";
import { evaluateK8s, k8sIntro, newK8sSim, runK8sHost, runK8sShell, type CheckItem, type ShellKind } from "@/data/labs/k8s-pod";
import { newShell, runShell, shortPath, type ShellState } from "@/data/labs/generic-shell";
import { MarkdownGuide, StepProgress } from "../MarkdownGuide";
import { GuideChecklist } from "./GuideChecklist";
import { GuideEditorPane } from "./GuideEditorPane";
import { K8sEditorPane } from "./K8sPanes";
import { GuidePanel } from "../GuidePanel";
import { SplitPane } from "../SplitPane";
import { Terminal, type TermLine } from "../Terminal";
import { ToolRail, type RailItem } from "../ToolRail";
import { WorkspaceTabs, StatusDot, type WsTab } from "../WorkspaceTabs";
import { ThemeToggle, TimerPill, WorkspaceTopBar, formatLeft, useCountdown } from "../WorkspaceTopBar";
import { IconCloud, IconNetwork, IconPanel, IconPower, IconTerminal, PukuLogo } from "../icons";
import { DatabasesDialog, EndSessionDialog, IamTokenDialog, LabPassedDialog, LoadBalancerDialog, MachineDetailsDialog } from "./Dialogs";
import { CheckResults, CloudTray, NewTabMenu, ReconnectBanner, SessionToast, type NewTabKind } from "./Overlays";
import { CloudConsolePane, EditorAiPane, EditorFilesPane, PreviewPane, StatusBar } from "./Panes";
import { ActivatingPane, LockedPane, ReadyPane } from "./StatePanes";

const MODULE_CANVAS = "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress";

type Phase = "locked" | "ready" | "activating" | "running";
type Kind = "terminal" | "puku-cli" | "editor" | "lb" | "cloud";
type Tab = { id: string; kind: Kind; label: string; closable?: boolean };
type Overlay = null | "new-tab" | "tray" | "lb" | "databases" | "machine" | "iam" | "passed" | "end";

const T = {
  terminal: { id: "terminal", kind: "terminal", label: "Terminal" } as Tab,
  terminal2: { id: "terminal2", kind: "terminal", label: "Terminal 2", closable: true } as Tab,
  editor: { id: "editor", kind: "editor", label: "Puku editor" } as Tab,
  lb: { id: "lb", kind: "lb", label: "Load balancer · :8080", closable: true } as Tab,
  cloud: { id: "cloud", kind: "cloud", label: "Cloud console", closable: true } as Tab,
};
const BASE = [T.terminal, T.terminal2, T.editor, T.lb];
const K8S_BASE = [T.terminal, T.editor];
const guideIntro: TermLine[] = [{ kind: "out", text: "Welcome to Ubuntu 22.04.4 LTS (GNU/Linux 6.5.0-1022-aws x86_64)\nType help to see the commands this lab VM understands." }];

type Preset = {
  phase: Phase;
  tabs: Tab[];
  active: string;
  editorMode: "files" | "ai";
  overlay: Overlay;
  check: null | "failed";
  toast: boolean;
  lost: boolean;
  animate: boolean;
  timeLeft?: number;
};

function preset(state: LabState, base: Tab[] = BASE): Preset {
  const p: Preset = { phase: "running", tabs: base, active: "terminal", editorMode: "files", overlay: null, check: null, toast: false, lost: false, animate: false };
  switch (state) {
    case "locked":
      return { ...p, phase: "locked" };
    case "ready":
      return { ...p, phase: "ready" };
    case "activating":
      return { ...p, phase: "activating" };
    case "terminal":
      return { ...p, animate: true };
    case "new-tab":
      return { ...p, overlay: "new-tab" };
    case "cloud-console":
      return { ...p, tabs: [T.cloud, T.terminal], active: "cloud" };
    case "editor-files":
      return { ...p, tabs: [T.terminal, T.editor, T.lb], active: "editor" };
    case "editor-ai":
      return { ...p, tabs: [T.terminal, T.editor], active: "editor", editorMode: "ai" };
    case "expose":
      return { ...p, overlay: "lb" };
    case "preview":
      return { ...p, tabs: [T.terminal, T.editor, T.lb], active: "lb" };
    case "cloud-tray":
      return { ...p, overlay: "tray" };
    case "databases":
      return { ...p, overlay: "databases" };
    case "machine":
      return { ...p, overlay: "machine" };
    case "iam-token":
      return { ...p, overlay: "iam" };
    case "session-ending":
      return { ...p, toast: true, timeLeft: 9 * 60 };
    case "reconnecting":
      return { ...p, lost: true };
    case "check-failed":
      return { ...p, tabs: [T.terminal, T.lb], check: "failed" };
    case "passed":
      return { ...p, overlay: "passed" };
    case "end-session":
      return { ...p, overlay: "end" };
  }
}

const tabIcon = (t: Tab) => (t.kind === "editor" ? <PukuLogo width={12} height={12} /> : t.kind === "puku-cli" ? <PukuLogo width={11} height={14} /> : undefined);

const pukuCliScript: TermLine[] = [{ kind: "out", text: "Puku agent ready. Ask in plain words, or type help." }];
const pukuCliK8s = (cmd: string) => {
  if (cmd === "help") return "Ask things like: why is my pod ContainerCreating? · how do I get inside the pod? · explain the manifest";
  const c = cmd.toLowerCase();
  const tip = c.includes("creat") || c.includes("pending")
    ? "ContainerCreating means the node is still pulling nginx:latest. Give it a few seconds, then run kubectl get pod again."
    : c.includes("inside") || c.includes("exec") || c.includes("shell")
      ? "Use kubectl exec -it my-nginx -- /bin/sh. Your prompt changes to root@my-nginx:/#, then try nginx -v."
      : "Start with kubectl run my-nginx --image=nginx:latest --restart=Never --port=80, then kubectl get pod.";
  return [{ kind: "out" as const, text: `puku › Looking at your cluster…\npuku › ${tip}` }];
};
const pukuCli = (cmd: string) => {
  if (cmd === "help") return "Ask things like: why is names.txt empty? · explain select() · fix report.sh";
  return [{ kind: "out" as const, text: `puku › Looking at your home folder…\npuku › ${cmd.includes("names") ? "names.txt is written by step 2. Run the jq command with > names.txt at the end." : "Try jq -r with select(.state==\"running\") and pipe the names into names.txt."}` }];
};
const term2Script: TermLine[] = [{ kind: "out", text: "Welcome to Ubuntu 22.04.4 LTS (GNU/Linux 6.5.0-1022-aws x86_64)\nLast login: Thu Dec 17 09:12:04 2026 from 10.0.4.1" }];
const extraCommands = { ...terminalCommands, "redis-cli -h 10.0.4.21 -a $REDIS_PASSWORD": "Warning: Using a password with '-a' on the command line may not be safe.\n10.0.4.21:6379> PING\nPONG" };

/** `guide` is the lab README (verbatim) for README-driven labs; the server page passes it in. */
export function LabWorkspace({ id, guide: guideMd }: { id: string; guide?: string }) {
  const state = useScreenState<LabState>("terminal");
  const lab = useMemo(() => findLab(id) ?? getLab(id), [id]);
  return <Workspace key={state} lab={lab} state={state} guideMd={guideMd} />;
}

function Workspace({ lab, state, guideMd }: { lab: Lab; state: LabState; guideMd?: string }) {
  const router = useRouter();
  const toast = useToast();
  const setMini = useCallback((text: string) => void toast.success(text), [toast]);
  const k8s = lab.kind === "k8s";
  const readme = lab.kind === "guide";
  const meta = lab.guide;
  const md = meta && guideMd ? guideMd : null;
  const baseTabs = k8s || readme ? K8S_BASE : BASE;
  const moduleHref = lab.moduleHref ?? MODULE_CANVAS;
  const init = useMemo(() => preset(state, baseTabs), [state, baseTabs]);
  const [phase, setPhase] = useState<Phase>(init.phase);
  const [tabs, setTabs] = useState<Tab[]>(init.tabs);
  const [active, setActive] = useState(init.active);
  const [editorMode] = useState(init.editorMode);
  const [overlay, setOverlay] = useState<Overlay>(init.overlay);
  const [check, setCheck] = useState<null | "running" | "failed" | "passed">(init.check);
  const [checkRuns, setCheckRuns] = useState(init.check ? 1 : 0);
  const [toastOpen, setToastOpen] = useState(init.toast);
  const [toastDismissed, setToastDismissed] = useState(false);
  const [lost, setLost] = useState(init.lost);
  const [attempt, setAttempt] = useState(2);
  const [mobileView, setMobileView] = useState<"guide" | "work">(init.phase === "locked" ? "guide" : "work");
  const [guideHidden, setGuideHidden] = useState(false);
  const [guideExpanded, setGuideExpanded] = useState(false);
  const [inject, setInject] = useState<{ id: number; cmd: string; type?: boolean } | null>(null);
  const [menuLeft, setMenuLeft] = useState<number | undefined>();
  const [animateTerm, setAnimateTerm] = useState(init.animate);
  const [left, setLeft] = useCountdown(init.timeLeft ?? lab.sessionLeftSec, phase === "running");
  const counter = useRef(3);

  /* Kubernetes lab: the simulated cluster (checks read this), plus per-tab container shells. */
  const sim = useRef(newK8sSim());
  const [shells, setShells] = useState<Record<string, { pod: string; kind: ShellKind }>>({});
  const shellsRef = useRef(shells);
  const [yamlWritten, setYamlWritten] = useState(false);
  const [checkItems, setCheckItems] = useState<CheckItem[] | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const setShell = (tabId: string, sh: { pod: string; kind: ShellKind } | null) => {
    const next = { ...shellsRef.current };
    if (sh) next[tabId] = sh;
    else delete next[tabId];
    shellsRef.current = next;
    setShells(next);
  };
  /* README labs: a generic shell per terminal tab, plus the learner's own step checklist. */
  const genShells = useRef<Record<string, ShellState>>({});
  const [cwds, setCwds] = useState<Record<string, string>>({});
  const [ticked, setTicked] = useState<boolean[]>(() => (meta?.checklist ?? []).map(() => state === "passed"));
  const genericCommand = (tabId: string) => (cmd: string) => {
    const sh = (genShells.current[tabId] ??= newShell(guideMd ?? ""));
    const lines = runShell(sh, cmd);
    if (cwds[tabId] !== sh.cwd) setCwds((c) => ({ ...c, [tabId]: sh.cwd }));
    return lines;
  };
  const k8sCommand = (tabId: string) => (cmd: string) => {
    const sh = shellsRef.current[tabId];
    if (sh) {
      const res = runK8sShell(sim.current, cmd, sh.pod, sh.kind);
      if (res.exit) setShell(tabId, null);
      return res.lines;
    }
    const res = runK8sHost(sim.current, cmd, Date.now());
    if (res.shell) setShell(tabId, res.shell);
    if (sim.current.yaml !== yamlWritten) setYamlWritten(sim.current.yaml);
    return res.lines;
  };
  const col = useRef<HTMLDivElement>(null);

  /* Session warning appears on its own at 10 minutes. */
  useEffect(() => {
    if (phase === "running" && left === 600 && !toastDismissed) setToastOpen(true);
  }, [left, phase, toastDismissed]);

  /* Reconnect loop: attempt ticks every 4s, succeeds on attempt 4. */
  useEffect(() => {
    if (!lost) return;
    const t = setTimeout(() => {
      if (attempt >= 4) {
        setLost(false);
        setAttempt(2);
        setMini("Reconnected. Your session is back.");
      } else setAttempt((a) => a + 1);
    }, 4000);
    return () => clearTimeout(t);
  }, [lost, attempt]);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const activeTab = tabs.find((t) => t.id === active) ?? tabs[0];

  const ensureTab = (tab: Tab) => {
    setTabs((ts) => (ts.some((t) => t.id === tab.id) ? ts : [...ts, tab]));
    setActive(tab.id);
    setMobileView("work");
  };
  const closeTab = (tid: string) => {
    const i = tabs.findIndex((t) => t.id === tid);
    const rest = tabs.filter((t) => t.id !== tid);
    setTabs(rest);
    if (tid === active && rest.length) setActive(rest[Math.max(0, i - 1)].id);
  };
  const pickNewTab = (k: NewTabKind) => {
    setOverlay(null);
    if (k === "exposed") return ensureTab(T.lb);
    const n = counter.current++;
    ensureTab(k === "terminal" ? { id: `term-${n}`, kind: "terminal", label: `Terminal ${n}`, closable: true } : { id: `puku-${n}`, kind: "puku-cli", label: "Puku CLI", closable: true });
  };
  const toggleNewTab = () => {
    if (overlay === "new-tab") return setOverlay(null);
    const btn = col.current?.querySelector<HTMLElement>('[aria-label="Open a new tab"]');
    if (btn && col.current) setMenuLeft(Math.max(8, btn.getBoundingClientRect().left - col.current.getBoundingClientRect().left - 30));
    setOverlay("new-tab");
  };

  /** Guide "Run" and editor buttons: type the command into the main terminal. */
  const runInTerminal = (cmd: string) => {
    if (phase !== "running") return;
    ensureTab(tabs.find((t) => t.id === "terminal") ?? T.terminal);
    setInject({ id: Date.now(), cmd, type: true });
  };

  const runCheck = () => {
    if (phase !== "running") return;
    setCheck("running");
    setMobileView("work");
    setTimeout(() => {
      if (k8s) {
        const items = evaluateK8s(sim.current, Date.now());
        setCheckItems(items);
        if (items.every((c) => c.ok)) {
          setCheck("passed");
          setTimeout(() => setOverlay("passed"), 500);
        } else setCheck("failed");
      } else if (checkRuns === 0) {
        setCheck("failed");
      } else {
        setCheck("passed");
        setTimeout(() => setOverlay("passed"), 500);
      }
      setCheckRuns((n) => n + 1);
    }, 1400);
  };

  const endSession = () => {
    router.push(moduleHref);
    setOverlay(null);
    setPhase("ready");
    setCheck(null);
    setToastOpen(false);
    setMini("Session ended. Lab time stopped.");
  };

  const activated = useCallback(() => {
    setPhase("running");
    setTabs(baseTabs);
    setActive("terminal");
    setAnimateTerm(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseTabs]);

  /* --------------------------------- top bar --------------------------------- */
  const pre = phase !== "running";
  const warn = left < 600;
  const timer =
    phase === "locked" ? null : phase === "ready" ? (
      <TimerPill label="Not started" progress={0} />
    ) : phase === "activating" ? (
      <TimerPill label="Starting…" progress={0} indeterminate />
    ) : lost ? (
      <TimerPill label="Reconnecting…" progress={(left / lab.sessionTotalSec) * 100} />
    ) : (
      <TimerPill label={formatLeft(left)} progress={(left / lab.sessionTotalSec) * 100} tone={warn ? "warn" : "ok"} />
    );

  /* ---------------------------------- rail ---------------------------------- */
  const cloudOpen = overlay === "tray" || overlay === "databases" || overlay === "machine" || overlay === "iam";
  const kind = activeTab?.kind;
  const rail: RailItem[] = [
    { id: "guide", label: guideHidden ? "Show lab guide" : "Hide lab guide", icon: (c) => <IconPanel color={c} />, state: pre ? "active" : guideHidden ? "open" : "idle", onClick: () => !pre && setGuideHidden((v) => !v) },
    { id: "lb", label: "Load balancer", icon: (c) => <IconNetwork color={c} />, state: overlay === "lb" ? "open" : kind === "lb" ? "active" : "idle", disabled: pre, onClick: () => setOverlay("lb") },
    { id: "terminal", label: "Terminal", icon: (c) => <IconTerminal color={c} />, state: !pre && (kind === "terminal" || kind === "cloud" || kind === "puku-cli") ? "active" : "idle", disabled: pre, onClick: () => ensureTab(tabs.find((t) => t.kind === "terminal") ?? T.terminal) },
    { id: "puku", label: "Puku editor", icon: () => <PukuLogo />, state: kind === "editor" && !pre ? "active" : "idle", disabled: pre, onClick: () => ensureTab(T.editor) },
    { id: "cloud", label: "Cloud tray", icon: (c) => <IconCloud color={c} />, state: cloudOpen ? "open" : "idle", disabled: pre, onClick: () => setOverlay(overlay === "tray" ? null : "tray") },
  ];

  /* --------------------------------- content --------------------------------- */
  const termTabs = tabs.filter((t) => t.kind === "terminal" || t.kind === "puku-cli");
  const showStatusBar = kind === "terminal" || kind === "puku-cli" || kind === "cloud";

  const workspace =
    phase === "locked" ? (
      <LockedPane
        lab={lab}
        onGetHandsOn={() => {
          setPhase("ready");
          setMini("Hands-on unlocked for 12 months.");
        }}
        onKeepReading={() => {
          setMobileView("guide");
          setGuideExpanded(true);
        }}
      />
    ) : phase === "ready" ? (
      <ReadyPane lab={lab} onActivate={() => setPhase("activating")} />
    ) : phase === "activating" ? (
      <ActivatingPane startAt={state === "activating" ? 13 : 0} onDone={activated} steps={lab.activation} />
    ) : (
      <div ref={col} className="relative flex min-h-0 flex-1 flex-col bg-terminal">
        <WorkspaceTabs
          tabs={tabs.map<WsTab>((t) => ({ id: t.id, label: t.label, icon: tabIcon(t), dot: t.kind === "editor" ? undefined : lost && t.kind === "terminal" ? "err" : "ok", closable: t.closable }))}
          active={active}
          onSelect={(tid) => setActive(tid)}
          onClose={closeTab}
          onAdd={toggleNewTab}
          addOpen={overlay === "new-tab"}
          status={showStatusBar ? lost ? <StatusDot tone="err" label="Disconnected · retrying" pulse /> : <StatusDot tone="ok" label={`VM running · ${lab.machine.ip}`} pulse /> : undefined}
        />
        <NewTabMenu open={overlay === "new-tab"} onClose={closeOverlay} onPick={pickNewTab} left={menuLeft} />
        <AnimatePresence initial={false}>{lost && (kind === "terminal" || kind === "puku-cli") && <ReconnectBanner attempt={attempt} max={5} onRetry={() => setAttempt(4)} />}</AnimatePresence>

        {termTabs.map((t) => (
          <div key={t.id} className={cn("min-h-0 flex-1 flex-col", t.id === active ? "flex" : "hidden")}>
            <Terminal
              script={t.id === "terminal" ? (k8s ? k8sIntro : readme ? guideIntro : terminalScript) : t.kind === "puku-cli" ? pukuCliScript : t.id === "terminal2" ? term2Script : []}
              animate={t.id === "terminal" ? animateTerm : t.id.startsWith("term-") || t.kind === "puku-cli"}
              commands={k8s || readme ? undefined : extraCommands}
              onCommand={t.kind === "puku-cli" ? (k8s ? pukuCliK8s : pukuCli) : k8s ? k8sCommand(t.id) : readme ? genericCommand(t.id) : undefined}
              host={t.kind === "puku-cli" ? "puku" : (lab.host ?? "lab")}
              prompt={k8s && shells[t.id] ? `root@${shells[t.id].pod}:/#` : readme && cwds[t.id] && shortPath(cwds[t.id]) !== "~" ? `ubuntu@${lab.host ?? "lab"}:${shortPath(cwds[t.id])}$` : undefined}
              nowrap={k8s || readme}
              dim={lost}
              disabled={lost}
              autoFocus={t.id === active && t.id !== "terminal"}
              inject={t.id === "terminal" ? inject : null}
              ariaLabel={t.label}
            />
          </div>
        ))}
        {kind === "cloud" && <CloudConsolePane />}
        {kind === "editor" && (readme ? <GuideEditorPane readme={guideMd ?? ""} /> : k8s ? <K8sEditorPane hasFile={yamlWritten} onRun={runInTerminal} canRun={phase === "running"} /> : editorMode === "ai" ? <EditorAiPane /> : <EditorFilesPane />)}
        {kind === "lb" && <PreviewPane />}
        {tabs.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="text-[13px] text-ink-3">All tabs are closed.</p>
            <Button variant="primary" onClick={() => ensureTab(T.terminal)}>
              Open terminal
            </Button>
          </div>
        )}
        {showStatusBar && <StatusBar left={k8s ? "ubuntu 22.04 · kubeadm v1.31.4 · 2 nodes" : readme ? "ubuntu 22.04 · docker · git · 2 vCPU · 4 GB" : `${lab.machine.os.toLowerCase()} · 2 vCPU · 4 GB`} right="Lab time counts only while the VM runs" />}
        <AnimatePresence>
          {check && (
            <CheckResults
              running={check === "running"}
              passedAll={check === "passed"}
              onAgain={runCheck}
              onClose={() => setCheck(null)}
              items={k8s ? (checkItems ?? evaluateK8s(newK8sSim(), 0)) : undefined}
            />
          )}
        </AnimatePresence>
      </div>
    );

  const checkCard = (
        <div className="mt-2 flex flex-col gap-3 rounded-[2px] border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[14px] leading-[18px] font-medium text-ink">Done with the steps?</span>
            <span className="text-[13px] leading-[18px] text-ink-3">{phase === "running" ? "Puku checks your cluster: the Pod, its status and your exec session." : "Start the machine to check your work."}</span>
          </div>
          <Button variant="primary" disabled={phase !== "running" || check === "running"} onClick={runCheck}>
            {check === "running" ? "Checking…" : "Check my work"}
          </Button>
        </div>
  );

  const guidePanel = md && meta ? (
    <GuidePanel expanded={guideExpanded} onToggleExpand={() => setGuideExpanded((v) => !v)} subheader={meta.steps.length ? <StepProgress steps={meta.steps} active={activeStep} /> : undefined}>
      <MarkdownGuide
        markdown={md}
        imageBase={meta.imageBase}
        steps={meta.steps}
        onRun={runInTerminal}
        runDisabled={phase !== "running"}
        onActiveStep={setActiveStep}
        footer={
          readme ? (
            <GuideChecklist
              items={meta.checklist}
              ticked={ticked}
              onToggle={(i) => setTicked((t) => t.map((v, j) => (j === i ? !v : v)))}
              onComplete={() => setOverlay("passed")}
            />
          ) : (
            checkCard
          )
        }
      />
    </GuidePanel>
  ) : (
    <GuidePanel
      blocks={guide}
      expanded={guideExpanded}
      onToggleExpand={() => setGuideExpanded((v) => !v)}
      renderCheck={() => (
        <div className="mt-2 flex flex-col gap-3 rounded-[2px] border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[14px] leading-[18px] font-medium text-ink">Done with the steps?</span>
            <span className="text-[13px] leading-[18px] text-ink-3">{phase === "running" ? "Puku checks your machine and marks the lab." : "Start the machine to check your work."}</span>
          </div>
          <Button variant="primary" disabled={phase !== "running" || check === "running"} onClick={runCheck}>
            {check === "running" ? "Checking…" : "Check my work"}
          </Button>
        </div>
      )}
    />
  );

  const segValue = mobileView === "guide" ? "guide" : kind === "editor" ? "editor" : "terminal";
  const mm = Math.round((lab.sessionLeftSec - left) / 60);
  const used = `${Math.max(36, 36 + mm)}m`;

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-frame text-ink">
      <WorkspaceTopBar
        crumbs={[{ label: lab.course, href: moduleHref }]}
        homeHref={moduleHref}
        title={lab.title}
        right={
          <>
            {timer}
            <ThemeToggle className="hidden sm:flex" />
          </>
        }
      />
      <div className="flex min-h-0 flex-1">
        <ToolRail items={rail} dim={pre} end={{ label: "End session", icon: <IconPower className={phase === "activating" ? "text-ink-3" : "text-danger"} />, hidden: phase === "locked" || phase === "ready", muted: phase === "activating", onClick: () => phase === "running" && setOverlay("end") }} />
        <SplitPane
          left={guidePanel}
          right={
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="flex min-h-0 flex-1 flex-col">
                {workspace}
              </motion.div>
            </AnimatePresence>
          }
          expanded={guideExpanded}
          leftClassName={cn(mobileView !== "guide" && "max-lg:hidden", guideHidden && !guideExpanded && "lg:hidden")}
          rightClassName={cn(mobileView === "guide" && "max-lg:hidden")}
        />
      </div>

      {/* Mobile: Guide · Terminal · Editor */}
      <nav aria-label="Workspace views" className="flex h-14 shrink-0 items-center gap-2 border-t border-line bg-terminal px-3 pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Segmented
          className="min-w-0 flex-1 [&>button]:flex-1 [&>button]:justify-center [&>button]:px-2"
          value={segValue}
          onChange={(v) => {
            if (v === "guide") return setMobileView("guide");
            setMobileView("work");
            if (phase !== "running") return;
            if (v === "editor") ensureTab(T.editor);
            else ensureTab(tabs.find((t) => t.kind === "terminal") ?? T.terminal);
          }}
          options={[
            { value: "guide", label: "Guide" },
            { value: "terminal", label: "Terminal" },
            { value: "editor", label: "Editor" },
          ]}
        />
        <button type="button" aria-label="Cloud tray" disabled={pre} onClick={() => setOverlay(overlay === "tray" ? null : "tray")} className={cn("flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-line transition-colors disabled:opacity-40", cloudOpen ? "bg-line-strong" : "bg-card")}>
          <IconCloud size={16} className="text-ink-3" />
        </button>
        <button type="button" aria-label="Load balancer" disabled={pre} onClick={() => setOverlay("lb")} className="hidden size-8 shrink-0 items-center justify-center rounded-[4px] border border-line bg-card disabled:opacity-40 xs:flex">
          <IconNetwork size={16} className="text-ink-3" />
        </button>
        <button type="button" aria-label="End session" disabled={phase !== "running"} onClick={() => setOverlay("end")} className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-danger/25 disabled:opacity-40">
          <IconPower size={16} className="text-danger" />
        </button>
      </nav>

      <CloudTray
        open={overlay === "tray"}
        onClose={closeOverlay}
        lab={lab}
        onDatabases={() => setOverlay("databases")}
        onMachine={() => setOverlay("machine")}
        onIam={() => setOverlay("iam")}
      />
      <LoadBalancerDialog
        open={overlay === "lb"}
        onClose={closeOverlay}
        lab={lab}
        onExposed={() => {
          setOverlay(null);
          ensureTab(T.lb);
          setMini("Port 8080 is live at lab-7kq9-8080.poridhi.io");
        }}
      />
      <DatabasesDialog
        open={overlay === "databases"}
        onClose={closeOverlay}
        onRunInTerminal={(cmd) => {
          setOverlay(null);
          ensureTab(T.terminal);
          setInject({ id: Date.now(), cmd });
        }}
      />
      <MachineDetailsDialog open={overlay === "machine"} onClose={closeOverlay} lab={lab} demoCopied={state === "machine"} />
      <IamTokenDialog open={overlay === "iam"} onClose={closeOverlay} expires={formatLeft(left).replace(" left", "")} />
      <LabPassedDialog open={overlay === "passed"} onClose={closeOverlay} lab={lab} onEndSession={() => setOverlay("end")} />
      <EndSessionDialog open={overlay === "end"} onClose={closeOverlay} onConfirm={endSession} used={used} tasks={readme ? `${ticked.filter(Boolean).length}/${ticked.length}` : k8s ? `${check === "passed" || state === "passed" ? 4 : (checkItems ?? []).filter((c) => c.ok).length}/4` : check === "passed" || state === "passed" ? "4/4" : "2/4"} />
      <SessionToast
        open={toastOpen && phase === "running"}
        minutes={Math.max(1, Math.ceil(left / 60))}
        hoursLeft={lab.labHoursLeft}
        onAdd={() => {
          setLeft((l) => l + 3600);
          setToastOpen(false);
          setToastDismissed(true);
          setMini("1 hour added to this session.");
        }}
        onDismiss={() => {
          setToastOpen(false);
          setToastDismissed(true);
        }}
      />
    </div>
  );
}
