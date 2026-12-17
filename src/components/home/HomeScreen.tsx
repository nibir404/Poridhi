"use client";

import { motion } from "framer-motion";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { user } from "@/data/user";
import { ChartRow, StatRow } from "./HomeCards";
import { AtRiskBar, ExamToast, FreezeToast, StreakPopover } from "./HomeOverlays";
import { NewLearner } from "./NewLearner";

export type HomeState = "default" | "streak-popover" | "exam-running" | "new-learner" | "at-risk" | "freeze-used";

export const HOME_STATES: { value: HomeState; label: string }[] = [
  { value: "default", label: "L00 · For you" },
  { value: "streak-popover", label: "L00.1 · Streak popover" },
  { value: "exam-running", label: "L00.2 · Exam running" },
  { value: "new-learner", label: "L00.3 · New learner" },
  { value: "at-risk", label: "S02 · Streak at risk" },
  { value: "freeze-used", label: "S04 · Freeze used" },
];

function Greeting({ text, tight }: { text: string; tight?: boolean }) {
  return (
    <motion.h1
      initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`${tight ? "" : "mb-4"} text-[26px] leading-[34px] font-normal tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-10`}
    >
      {text}
    </motion.h1>
  );
}

export function HomeScreen() {
  const state = useScreenState<HomeState>("default");
  const exam = state === "exam-running";
  const fresh = state === "new-learner";

  return (
    <AppShell
      active="home"
      machine={!fresh}
      machineLabel={exam ? "AI exam · 24:18" : undefined}
      machineHref={exam ? "/exam/users-and-groups?state=build" : undefined}
      streak={fresh ? 0 : undefined}
      coins={fresh ? 0 : undefined}
    >
      <div key={state} className="mx-auto flex w-full max-w-[1376px] flex-col gap-6 md:pt-5">
        {state === "at-risk" && <AtRiskBar />}
        {fresh ? (
          <>
            <Greeting tight text={`Welcome, ${user.firstName}`} />
            <NewLearner />
          </>
        ) : (
          <>
            <Greeting text={`Good evening, ${user.firstName}`} />
            <StatRow />
            <ChartRow />
          </>
        )}
      </div>
      {state === "streak-popover" && <StreakPopover />}
      {exam && <ExamToast />}
      {state === "freeze-used" && <FreezeToast />}
      <StateSwitcher states={HOME_STATES} />
    </AppShell>
  );
}
