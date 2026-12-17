"use client";

import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { multiStates, singleStates, type MultiState, type SingleState } from "@/data/exam";
import { ExamBoot } from "./ExamBoot";
import { ExamOverview } from "./ExamOverview";
import { ExamReview } from "./ExamReview";
import { ExamGrading, ExamResult } from "./ExamResult";
import { ExamWorkspace } from "./ExamWorkspace";

const WORKSPACE_SINGLE = new Set<SingleState>(["build", "checks", "chat", "reflect", "menu", "report", "warning", "back-online", "end-early", "submit", "times-up", "canvas"]);
const WORKSPACE_MULTI = new Set<MultiState>(["step-1", "step-passed", "checks", "submit", "times-up"]);

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell active="groups" machineLabel="Lab 04 · 1h 12m">
      {children}
    </AppShell>
  );
}

/** /exam/[id] — single-question AI exam, every X screen via ?state=. */
export function ExamSingleFlow() {
  const state = useScreenState<SingleState>("overview");
  let body: React.ReactNode;
  if (WORKSPACE_SINGLE.has(state)) body = <ExamWorkspace key={state} screen={state} />;
  else if (state === "starting") body = <ExamBoot key={state} />;
  else {
    let inner: React.ReactNode;
    switch (state) {
      case "grading":
        inner = <ExamGrading key={state} next="passed" />;
        break;
      case "passed":
        inner = <ExamResult key={state} kind="passed" />;
        break;
      case "not-passed":
        inner = <ExamResult key={state} kind="not-passed" />;
        break;
      case "review":
        inner = <ExamReview key={state} />;
        break;
      case "locked":
      case "retake-waiting":
      case "attempt-2":
      case "start-confirm":
        inner = <ExamOverview key={state === "start-confirm" ? "overview" : state} variant={state} />;
        break;
      default:
        inner = <ExamOverview key="overview" variant="ready" />;
    }
    body = <Shell>{inner}</Shell>;
  }
  return (
    <>
      {body}
      <StateSwitcher states={[...singleStates]} />
    </>
  );
}

/** /exam/[id]/multi — multi-step exam (MQ screens). */
export function ExamMultiFlow() {
  const state = useScreenState<MultiState>("overview");
  let body: React.ReactNode;
  if (WORKSPACE_MULTI.has(state)) body = <ExamWorkspace key={state} screen={state} multi />;
  else if (state === "result") body = <Shell><ExamResult key={state} kind="multi" /></Shell>;
  else if (state === "review") body = <Shell><ExamReview key={state} multi /></Shell>;
  else body = <Shell><ExamOverview variant="multi" multi /></Shell>;
  return (
    <>
      {body}
      <StateSwitcher states={[...multiStates]} />
    </>
  );
}
