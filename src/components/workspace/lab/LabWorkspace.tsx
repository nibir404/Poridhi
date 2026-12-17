"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { Button, Segmented } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getLab, guide, terminalCommands, terminalScript, type Lab, type LabState } from "@/data/lab";
import { GuidePanel } from "../GuidePanel";
import { SplitPane } from "../SplitPane";
import { Terminal, type TermLine } from "../Terminal";
import { ToolRail, type RailItem } from "../ToolRail";
import { WorkspaceTabs, StatusDot, type WsTab } from "../WorkspaceTabs";
import { ThemeToggle, TimerPill, WorkspaceTopBar, formatLeft, useCountdown } from "../WorkspaceTopBar";
import { IconCloud, IconNetwork, IconPanel, IconPower, IconTerminal, PukuLogo } from "../icons";
import { DatabasesDialog, EndSessionDialog, IamTokenDialog, LabPassedDialog, LoadBalancerDialog, MachineDetailsDialog } from "./Dialogs";
import { CheckResults, CloudTray, MiniToast, NewTabMenu, ReconnectBanner, SessionToast, type NewTabKind } from "./Overlays";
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

function preset(state: LabState): Preset {
  const p: Preset = { phase: "running", tabs: BASE, active: "terminal", editorMode: "files", overlay: null, check: null, toast: false, lost: false, animate: false };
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
const pukuCli = (cmd: string) => {
  if (cmd === "help") return "Ask things like: why is names.txt empty? · explain select() · fix report.sh";
  return [{ kind: "out" as const, text: `puku › Looking at your home folder…\npuku › ${cmd.includes("names") ? "names.txt is written by step 2. Run the jq command with > names.txt at the end." : "Try jq -r with select(.state==\"running\") and pipe the names into names.txt."}` }];
};
const term2Script: TermLine[] = [{ kind: "out", text: "Welcome to Ubuntu 22.04.4 LTS (GNU/Linux 6.5.0-1022-aws x86_64)\nLast login: Thu Dec 17 09:12:04 2026 from 10.0.4.1" }];
const extraCommands = { ...terminalCommands, "redis-cli -h 10.0.4.21 -a $REDIS_PASSWORD": "Warning: Using a password with '-a' on the command line may not be safe.\n10.0.4.21:6379> PING\nPONG" };

export function LabWorkspace({ id }: { id: string }) {
  const state = useScreenState<LabState>("terminal");
  const lab = useMemo(() => getLab(id), [id]);
  return <Workspace key={state} lab={lab} state={state} />;
}

function Workspace({ lab, state }: { lab: Lab; state: LabState }) {
  const router = useRouter();
  const init = useMemo(() => preset(state), [state]);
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
  const [mini, setMini] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"guide" | "work">(init.phase === "locked" ? "guide" : "work");
  const [guideHidden, setGuideHidden] = useState(false);
  const [guideExpanded, setGuideExpanded] = useState(false);
  const [inject, setInject] = useState<{ id: number; cmd: string } | null>(null);
  const [menuLeft, setMenuLeft] = useState<number | undefined>();
  const [animateTerm, setAnimateTerm] = useState(init.animate);
  const [left, setLeft] = useCountdown(init.timeLeft ?? lab.sessionLeftSec, phase === "running");
  const counter = useRef(3);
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
  const clearMini = useCallback(() => setMini(null), []);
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

  const runCheck = () => {
    if (phase !== "running") return;
    setCheck("running");
    setMobileView("work");
    setTimeout(() => {
      if (checkRuns === 0) {
        setCheck("failed");
      } else {
        setCheck("passed");
        setTimeout(() => setOverlay("passed"), 500);
      }
      setCheckRuns((n) => n + 1);
    }, 1400);
  };

  const endSession = () => {
    router.push(MODULE_CANVAS);
    setOverlay(null);
    setPhase("ready");
    setCheck(null);
    setToastOpen(false);
    setMini("Session ended. Lab time stopped.");
  };

  const activated = useCallback(() => {
    setPhase("running");
    setTabs(BASE);
    setActive("terminal");
    setAnimateTerm(true);
  }, []);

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
      <ActivatingPane startAt={state === "activating" ? 13 : 0} onDone={activated} />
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
              script={t.id === "terminal" ? terminalScript : t.kind === "puku-cli" ? pukuCliScript : t.id === "terminal2" ? term2Script : []}
              animate={t.id === "terminal" ? animateTerm : t.id.startsWith("term-") || t.kind === "puku-cli"}
              commands={extraCommands}
              onCommand={t.kind === "puku-cli" ? pukuCli : undefined}
              host={t.kind === "puku-cli" ? "puku" : "lab"}
              dim={lost}
              disabled={lost}
              autoFocus={t.id === active && t.id !== "terminal"}
              inject={t.id === "terminal" ? inject : null}
              ariaLabel={t.label}
            />
          </div>
        ))}
        {kind === "cloud" && <CloudConsolePane />}
        {kind === "editor" && (editorMode === "ai" ? <EditorAiPane /> : <EditorFilesPane />)}
        {kind === "lb" && <PreviewPane />}
        {tabs.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="text-[13px] text-ink-3">All tabs are closed.</p>
            <Button variant="primary" onClick={() => ensureTab(T.terminal)}>
              Open terminal
            </Button>
          </div>
        )}
        {showStatusBar && <StatusBar left={`${lab.machine.os.toLowerCase()} · 2 vCPU · 4 GB`} right="Lab time counts only while the VM runs" />}
        <AnimatePresence>{check && <CheckResults running={check === "running"} passedAll={check === "passed"} onAgain={runCheck} onClose={() => setCheck(null)} />}</AnimatePresence>
      </div>
    );

  const guidePanel = (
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
        crumbs={[{ label: lab.course, href: MODULE_CANVAS }]}
        homeHref={MODULE_CANVAS}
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
      <EndSessionDialog open={overlay === "end"} onClose={closeOverlay} onConfirm={endSession} used={used} tasks={check === "passed" || state === "passed" ? "4/4" : "2/4"} />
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
      <MiniToast text={mini} onDone={clearMini} />
    </div>
  );
}
