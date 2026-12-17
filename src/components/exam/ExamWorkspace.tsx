"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cloud, HelpCircle, MoreHorizontal, PanelLeft, Pencil, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Segmented } from "@/components/ui";
import { RollingText } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { singleChecks, stepChecks, steps, type Check } from "@/data/exam";
import { ExamContext } from "./ExamBoot";
import { EASE, PukuMark, Spinner, TimerIcon, fmtClock, useCountdown, useGoState, useMediaQuery } from "./parts";
import { ChatPanel } from "./WsChat";
import { BoardView, CodeView, EditorTabs, ReflectView, TerminalPane, type EditorView, type OutLine } from "./WsEditor";
import { ChatHint, EndEarlyDialog, MoreMenu, OnlineBanner, ReportDialog, ShortcutsDialog, StepPassedToast, SubmitDialog, SubmitMultiDialog, TimesUpDialog, WarningToast } from "./WsOverlays";
import { TaskPanel, type CheckStatus, type PanelTab, type RunState } from "./WsTaskPanel";

type DialogKey = null | "report" | "end" | "submit" | "submit-multi" | "times-up" | "shortcuts";

type Init = {
  time: number;
  tab?: PanelTab;
  /** how many single-question checks pass at the start; null = never run */
  level?: number | null;
  view?: EditorView;
  term?: "terminal" | "output";
  chat?: boolean;
  menu?: boolean;
  dialog?: DialogKey;
  toast?: "warning" | "step";
  banner?: boolean;
  hint?: boolean;
  step?: number | null;
  stepDone?: boolean[];
  extraFiles?: boolean;
  frozen?: boolean;
};

const T = (m: number, s: number) => m * 60 + s;

const SINGLE: Record<string, Init> = {
  build: { time: T(24, 18), level: null, hint: true },
  checks: { time: T(21, 40), tab: "checks", level: 4, term: "output" },
  chat: { time: T(24, 18), level: 4, chat: true },
  reflect: { time: T(8, 2), level: 6, view: "reflect", term: "output" },
  menu: { time: T(24, 18), level: 4, menu: true },
  report: { time: T(24, 18), level: 4, dialog: "report" },
  warning: { time: T(4, 52), level: 5, toast: "warning" },
  "back-online": { time: T(24, 18), level: 4, banner: true },
  "end-early": { time: T(24, 18), level: 4, dialog: "end" },
  submit: { time: T(7, 51), level: 6, dialog: "submit" },
  "times-up": { time: 0, level: 5, dialog: "times-up", frozen: true },
  canvas: { time: T(24, 18), level: null, view: "board", step: 1, stepDone: [true, false, false] },
};

const MULTI: Record<string, Init> = {
  "step-1": { time: T(24, 18), step: 0, stepDone: [false, false, false] },
  "step-passed": { time: T(24, 18), step: 0, stepDone: [false, false, false], toast: "step" },
  checks: { time: T(24, 18), step: 1, stepDone: [true, false, false], tab: "checks", term: "output", extraFiles: true },
  submit: { time: T(7, 51), step: 1, stepDone: [true, true, false], dialog: "submit-multi" },
  "times-up": { time: 0, step: 2, stepDone: [true, false, false], dialog: "times-up", frozen: true },
};

/** Results for a check list at a given pass level. */
function resultsFor(checks: Check[], level: number | "data"): CheckStatus[] {
  if (level === "data") return checks.map((c) => (c.pass ? "pass" : "fail"));
  // single: data has 4 passing; level 5 fixes sudoers, 6 fixes all
  return checks.map((c, i) => (c.pass || (level >= 5 && i === 3) || level >= 6 ? "pass" : "fail"));
}

function outputFor(checks: Check[], results: CheckStatus[], multiStep: number | null): OutLine[] {
  if (multiStep !== null) {
    return [
      { text: "$ run-checks --public", cls: "text-ink-3" },
      ...steps.map((s, i) => {
        const res = i === multiStep ? results : i < multiStep ? stepChecks[s.key].map(() => "pass" as const) : null;
        const p = res?.filter((r) => r === "pass").length ?? 0;
        const f = res ? res.length - p : 0;
        return { text: `Q${i + 1} ${s.name.toLowerCase().padEnd(12)}${res ? `${p} passed${f ? `  ${f} failed` : ""}` : `0 of ${stepChecks[s.key].length} — nothing set up yet`}`, cls: res ? (f ? "text-warning" : "text-success") : "text-ink-3" };
      }),
      ...checks.flatMap((c, i) => (results[i] === "fail" ? [{ text: `  × ${c.id.padEnd(22)}${c.output ?? ""}`, cls: "text-danger" }] : [])),
    ];
  }
  const out: OutLine[] = [{ text: "$ run-checks --public", cls: "text-ink-3" }];
  checks.forEach((c, i) => {
    const r = results[i];
    if (r === "pending") return;
    if (r === "running") out.push({ text: `◐ ${c.id}`, cls: "text-accent" });
    else {
      out.push({ text: `${r === "pass" ? "✓" : "×"} ${c.id.padEnd(28)}${c.time}`, cls: r === "pass" ? "text-success" : "text-danger" });
      if (r === "fail" && c.output) out.push({ text: `    ${c.output}`, cls: "text-ink-2" });
    }
  });
  if (results.every((r) => r === "pass" || r === "fail")) {
    const p = results.filter((r) => r === "pass").length;
    out.push({ text: `${p} passed, ${results.length - p} failed`, cls: p === results.length ? "text-success" : "text-ink-2" });
  }
  return out;
}

export function ExamWorkspace({ screen, multi = false }: { screen: string; multi?: boolean }) {
  const go = useGoState();
  const init = (multi ? MULTI[screen] : SINGLE[screen]) ?? (multi ? MULTI["step-1"] : SINGLE.build);
  const desktop = useMediaQuery("(min-width: 1024px)");

  const [tab, setTab] = useState<PanelTab>(init.tab ?? "task");
  const [view, setView] = useState<EditorView>(init.view ?? "code");
  const [term, setTerm] = useState<"terminal" | "output">(init.term ?? "terminal");
  const [chat, setChat] = useState(!!init.chat);
  const [chatInstant, setChatInstant] = useState(!!init.chat);
  const [patch, setPatch] = useState<"pending" | "kept" | "undone">("pending");
  const [menu, setMenu] = useState(!!init.menu);
  const [dialog, setDialog] = useState<DialogKey>(init.dialog ?? null);
  const [warn, setWarn] = useState(init.toast === "warning");
  const [banner, setBanner] = useState(!!init.banner);
  const [hint, setHint] = useState(!!init.hint);
  const [step, setStep] = useState<number | null>(init.step ?? null);
  const [stepDone, setStepDone] = useState<boolean[]>(init.stepDone ?? [false, false, false]);
  const [stepToast, setStepToast] = useState(false);
  const [mobilePane, setMobilePane] = useState<"task" | "editor" | "terminal">("editor");
  const [frozen, setFrozen] = useState(!!init.frozen);
  const [warnedOnce, setWarnedOnce] = useState(init.time <= 300);

  const checks: Check[] = step !== null ? stepChecks[steps[step].key] : singleChecks;

  const initialRun = useCallback((): RunState => {
    if (step !== null) {
      if (stepDone[step]) return { status: "done", results: checks.map(() => "pass"), ranAt: Date.now() };
      const s = steps[step];
      if (s.now === 0 && step === 2) return { status: "idle", results: checks.map(() => "pending"), ranAt: null };
      return { status: "done", results: resultsFor(checks, "data"), ranAt: Date.now() };
    }
    if (init.level === null || init.level === undefined) return { status: "idle", results: checks.map(() => "pending"), ranAt: null };
    return { status: "done", results: resultsFor(checks, init.level), ranAt: Date.now() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, stepDone]);

  const [run, setRun] = useState<RunState>(initialRun);
  // Reset run results when the step changes.
  useEffect(() => {
    setRun(initialRun());
  }, [step, initialRun]);

  // MQ3: step 1 passes, the strip fills and we auto-advance to step 2.
  useEffect(() => {
    if (init.toast !== "step") return;
    const a = window.setTimeout(() => setStepDone([true, false, false]), 500);
    const b = window.setTimeout(() => {
      setStep(1);
      setStepToast(true);
    }, 1100);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [init.toast]);

  const left = useCountdown(init.time, !frozen && init.time > 0, () => {
    setFrozen(true);
    setDialog("times-up");
  });
  const lowTime = left <= 300;
  useEffect(() => {
    if (lowTime && !warnedOnce && left > 0) {
      setWarn(true);
      setWarnedOnce(true);
    }
  }, [lowTime, warnedOnce, left]);

  /* ------------------------------ Run checks ----------------------------- */
  const level = Math.max(init.level ?? 4, patch === "kept" ? 5 : 0);
  const runChecks = useCallback(() => {
    if (run.status === "running" || frozen) return;
    const final = step !== null ? (stepDone[step] ? checks.map(() => "pass" as CheckStatus) : resultsFor(checks, "data")) : resultsFor(checks, level);
    setTab("checks");
    setTerm("output");
    if (!desktop) setMobilePane("task");
    setRun({ status: "running", results: checks.map(() => "pending"), ranAt: null });
    checks.forEach((_, i) => {
      window.setTimeout(() => setRun((r) => ({ ...r, results: r.results.map((x, j) => (j === i ? "running" : x)) })), i * 420 + 80);
      window.setTimeout(
        () =>
          setRun((r) => {
            const results = r.results.map((x, j) => (j === i ? final[i] : x));
            const done = i === checks.length - 1;
            return { status: done ? "done" : "running", results, ranAt: done ? Date.now() : null };
          }),
        i * 420 + 380,
      );
    });
  }, [run.status, frozen, step, stepDone, checks, level, desktop]);

  // keyboard: ⌘↵ run checks, ⌘L chat
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runChecks();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setChat((c) => !c);
        setHint(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runChecks]);

  const output = useMemo(() => (run.ranAt !== null || run.status === "running" ? outputFor(checks, run.results, step) : []), [checks, run, step]);
  const passed = run.results.filter((r) => r === "pass").length;

  const openChat = () => {
    setHint(false);
    if (!chat) setChatInstant(false);
    setChat((c) => !c);
  };

  const pickMenu = (k: "rules" | "shortcuts" | "report" | "end") => {
    setMenu(false);
    if (k === "rules") {
      setTab("rules");
      if (!desktop) setMobilePane("task");
    }
    if (k === "shortcuts") setDialog("shortcuts");
    if (k === "report") setDialog("report");
    if (k === "end") setDialog("end");
  };

  const railItems = [
    { k: "task", label: "Task", I: PanelLeft, on: view !== "board" },
    { k: "chat", label: "AI Chat", I: null, on: false },
    { k: "board", label: "Design canvas", I: Pencil, on: view === "board" },
    { k: "cloud", label: "Machine", I: Cloud, on: false },
  ];

  const editorCol = (
    <section className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[2px] border border-line-soft bg-window" aria-label="Editor">
      <EditorTabs view={view} onView={setView} extraFiles={init.extraFiles} chatOpen={chat} onChat={openChat} chatHint={<ChatHint open={hint && view === "code"} onClose={() => setHint(false)} />} />
      <OnlineBanner open={banner} onClose={() => setBanner(false)} />
      <StepPassedToast
        open={stepToast}
        step={0}
        onBack={() => {
          setStepToast(false);
          setStep(0);
        }}
        onDone={() => setStepToast(false)}
      />
      <div className={cn("flex min-h-0 flex-1 flex-col", mobilePane === "terminal" && "max-lg:hidden")}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex min-h-0 flex-1 flex-col">
            {view === "code" && <CodeView patched={patch === "kept"} readOnly={frozen} />}
            {view === "reflect" && <ReflectView />}
            {view === "board" && <BoardView onTerminal={() => setView("code")} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {view !== "board" && <TerminalPane tab={term} onTab={setTerm} output={output} readOnly={frozen} className={cn("lg:h-[210px] lg:flex-none", mobilePane === "terminal" ? "max-lg:flex-1" : "max-lg:hidden")} />}
    </section>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-frame">
      {/* Exam top bar */}
      <header className="relative flex h-12 shrink-0 items-center justify-between gap-2 pr-2 pl-4">
        <ExamContext />
        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <div className={cn("flex h-8 items-center gap-2 rounded-[2px] px-2 transition-colors sm:px-3", lowTime && left > 0 && "bg-warning-tint")} aria-live="off" title="Time left">
            <motion.span animate={lowTime && left > 0 ? { scale: [1, 1.15, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }}>
              <TimerIcon className={cn("size-3.5", lowTime ? "text-warning" : "text-success")} />
            </motion.span>
            <RollingText value={fmtClock(left)} className={cn("font-mono text-[12px] leading-4 transition-colors", lowTime ? "text-warning" : "text-ink")} />
          </div>
          <Button variant="secondary" onClick={runChecks} disabled={frozen} className="gap-[6px] border-line bg-transparent text-ink max-sm:w-8 max-sm:px-0" aria-label="Run checks">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={run.status === "running" ? "r" : "p"} className="flex" initial={{ opacity: 0, scale: 0.6, rotate: -45 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.15 }}>
                {run.status === "running" ? <Spinner className="size-3" /> : <Play className="size-3 fill-ink text-ink" />}
              </motion.span>
            </AnimatePresence>
            <span className="max-sm:hidden">Run checks</span>
          </Button>
          <Button variant="primary" disabled={frozen} className="px-[14px]" onClick={() => setDialog(multi ? "submit-multi" : "submit")}>
            Submit
          </Button>
          <button data-more-trigger aria-label="More" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className={cn("flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink", menu && "bg-raised text-ink")}>
            <MoreHorizontal className="size-4" strokeWidth={2} />
          </button>
        </div>
        <MoreMenu open={menu} onClose={() => setMenu(false)} onPick={pickMenu} />
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1 gap-2 px-2 pb-2 max-lg:pb-[68px] lg:pl-0">
        {/* Rail */}
        <nav className="hidden w-[52px] shrink-0 flex-col items-center justify-between py-2 lg:flex" aria-label="Workspace tools">
          <div className="flex flex-col gap-1">
            {railItems.map((r) => (
              <button
                key={r.k}
                aria-label={r.label}
                title={r.label}
                onClick={() => {
                  if (r.k === "chat") openChat();
                  if (r.k === "board") setView((v) => (v === "board" ? "code" : "board"));
                  if (r.k === "task") setView((v) => (v === "board" ? "code" : v));
                }}
                className={cn("relative flex size-10 items-center justify-center rounded-[2px] transition-colors active:scale-95", r.on || (r.k === "chat" && chat) ? "text-accent" : "text-ink-3 hover:bg-raised hover:text-ink-2")}
              >
                {(r.on || (r.k === "chat" && chat)) && <motion.span layoutId={`rail-${r.k}`} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 34 }} className="absolute inset-0 rounded-[2px] bg-on-accent" />}
                {r.I ? <r.I className="relative size-[18px]" strokeWidth={2} /> : <PukuMark className="relative h-[18px] w-[14px]" />}
              </button>
            ))}
          </div>
          <button aria-label="Help" className="flex size-10 items-center justify-center rounded-[2px] text-ink-3 transition-colors hover:bg-raised hover:text-ink-2">
            <HelpCircle className="size-[18px]" strokeWidth={2} />
          </button>
        </nav>

        <TaskPanel
          tab={tab}
          onTab={setTab}
          checks={checks}
          run={run}
          multiStep={step}
          stepDone={stepDone}
          onStep={(i) => setStep(i)}
          onRun={runChecks}
          className={cn("lg:w-[320px] lg:shrink-0 xl:w-[380px]", mobilePane === "task" ? "max-lg:flex-1" : "max-lg:hidden")}
        />

        <div className={cn("flex min-h-0 min-w-0 flex-1", mobilePane === "task" && "max-lg:hidden")}>{editorCol}</div>

        <AnimatePresence>
          {chat && (
            <motion.div
              key="chat"
              initial={desktop ? { width: 0, opacity: 0 } : { y: "100%" }}
              animate={desktop ? { width: 380, opacity: 1 } : { y: 0 }}
              exit={desktop ? { width: 0, opacity: 0 } : { y: "100%" }}
              transition={{ duration: 0.35, ease: EASE }}
              className="flex shrink-0 overflow-hidden max-lg:fixed max-lg:inset-0 max-lg:z-[65] max-lg:bg-frame max-lg:p-2 xl:static lg:absolute lg:top-12 lg:right-2 lg:bottom-2 lg:z-30 lg:shadow-[-24px_0_48px_#00000080] xl:shadow-none"
            >
              <ChatPanel instant={chatInstant} onClose={() => setChat(false)} patch={patch} onPatch={setPatch} className="w-full lg:w-[380px]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile segmented control */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex h-[60px] items-center justify-center border-t border-line-soft bg-window/95 px-3 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <Segmented
          className="w-full max-w-[420px] [&>button]:flex-1 [&>button]:justify-center"
          options={[
            { value: "task", label: "Task" },
            { value: "editor", label: "Editor" },
            { value: "terminal", label: "Terminal" },
          ]}
          value={mobilePane}
          onChange={setMobilePane}
        />
      </div>

      {/* Overlays */}
      <WarningToast
        open={warn}
        reflected={view === "reflect"}
        onClose={() => setWarn(false)}
        onReflect={() => {
          setWarn(false);
          setView("reflect");
          setMobilePane("editor");
        }}
        onSubmit={() => {
          setWarn(false);
          setDialog(multi ? "submit-multi" : "submit");
        }}
      />
      <ReportDialog open={dialog === "report"} onClose={() => setDialog(null)} />
      <ShortcutsDialog open={dialog === "shortcuts"} onClose={() => setDialog(null)} />
      <EndEarlyDialog
        open={dialog === "end"}
        left={left}
        onClose={() => setDialog(null)}
        onEnd={(m) => (m === "submit" ? go("grading") : go("retake-waiting"))}
      />
      <SubmitDialog open={dialog === "submit"} left={left} passed={passed || 6} words={112} onClose={() => setDialog(null)} onSubmit={() => go("grading")} />
      <SubmitMultiDialog
        open={dialog === "submit-multi"}
        onClose={() => setDialog(null)}
        onSubmit={() => go("result")}
        onOpenStep={(i) => {
          setDialog(null);
          setStep(i);
          setTab("task");
        }}
      />
      <TimesUpDialog open={dialog === "times-up"} multi={multi} onSee={() => go(multi ? "result" : "grading")} />
    </div>
  );
}
