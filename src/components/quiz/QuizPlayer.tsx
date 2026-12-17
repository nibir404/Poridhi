"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { getQuiz, quizStates, type QuizState } from "@/data/quiz";
import { cn } from "@/lib/cn";
import { fresh, isCorrect, isRight, seed, type PlayerState } from "./engine";
import { QuizActionBar } from "./QuizActionBar";
import { QuizFeedback } from "./QuizFeedback";
import { QuizOptionRow, type OptionStatus } from "./QuizOption";
import { QuizResults } from "./QuizResults";
import { QuizReview } from "./QuizReview";
import { QuizStart } from "./QuizStart";
import { QuizTopBar } from "./QuizTopBar";
import { EASE, Eyebrow, Rich, type SegStatus } from "./parts";

/** Reads ?state= and remounts the player so each designed state starts clean. */
export function QuizScreen({ id }: { id: string }) {
  const state = useScreenState<QuizState>("start");
  const valid = quizStates.some((s) => s.value === state) ? state : "start";
  return (
    <>
      <QuizPlayer key={valid} id={id} initial={valid} />
      <StateSwitcher states={[...quizStates]} />
    </>
  );
}

function scrollTop() {
  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
}

function QuizPlayer({ id, initial }: { id: string; initial: QuizState }) {
  const quiz = getQuiz(id)!;
  const [st, setSt] = useState<PlayerState>(() => seed(quiz, initial));

  const n = quiz.questions.length;
  const qi = st.order[st.pos];
  const q = quiz.questions[qi];
  const multi = q?.kind === "multi";
  const isLast = st.pos >= st.order.length - 1;
  const currentAnswer = st.answers[qi];
  const currentRight = isCorrect(currentAnswer);


  /* --------------------------------- actions --------------------------------- */
  const start = useCallback(() => {
    setSt({ ...fresh(quiz), phase: "question" });
    scrollTop();
  }, [quiz]);

  const pick = useCallback(
    (i: number) =>
      setSt((s) => {
        if (s.phase !== "question" || s.checked) return s;
        const question = quiz.questions[s.order[s.pos]];
        if (!question || i >= question.options.length) return s;
        if (question.kind === "multi") return { ...s, picked: s.picked.includes(i) ? s.picked.filter((x) => x !== i) : [...s.picked, i].sort() };
        return { ...s, picked: [i] };
      }),
    [quiz],
  );

  const check = useCallback(
    () =>
      setSt((s) => {
        if (s.phase !== "question" || s.checked || s.picked.length === 0) return s;
        const idx = s.order[s.pos];
        const answers = [...s.answers];
        answers[idx] = { picked: s.picked, correct: isRight(quiz, idx, s.picked) };
        return { ...s, answers, checked: true };
      }),
    [quiz],
  );

  const next = useCallback(() => {
    setSt((s) => {
      if (s.phase !== "question" || !s.checked) return s;
      if (s.pos >= s.order.length - 1) return { ...s, phase: "results", checked: false, picked: [] };
      return { ...s, pos: s.pos + 1, checked: false, picked: [] };
    });
    scrollTop();
  }, []);

  const skip = useCallback(() => {
    setSt((s) => {
      if (s.phase !== "question" || s.checked) return s;
      const idx = s.order[s.pos];
      const answers = [...s.answers];
      let order = s.order;
      let requeued = s.requeued;
      if (!s.requeued.includes(idx)) {
        order = [...s.order, idx];
        requeued = [...s.requeued, idx];
      } else {
        answers[idx] = { skipped: true };
      }
      if (s.pos >= order.length - 1) return { ...s, answers, order, requeued, phase: "results", picked: [] };
      return { ...s, answers, order, requeued, pos: s.pos + 1, picked: [] };
    });
    scrollTop();
  }, []);

  const toResults = () => {
    setSt((s) => ({ ...s, phase: "results" }));
    scrollTop();
  };
  const toReview = () => {
    setSt((s) => ({ ...s, phase: "review" }));
    scrollTop();
  };

  /* -------------------------------- keyboard --------------------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable=true]")) return;
      if (st.phase === "intro" && e.key === "Enter") {
        if (t?.closest("a, button")) return;
        e.preventDefault();
        start();
        return;
      }
      if (st.phase !== "question") return;
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        pick(Number(e.key) - 1);
        return;
      }
      if (e.key === "Enter") {
        if (t?.closest("a, button:not([data-option])")) return;
        e.preventDefault();
        if (st.checked) next();
        else check();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [st.phase, st.checked, start, pick, check, next]);

  /* ------------------------------ derived view -------------------------------- */
  const segments: SegStatus[] = quiz.questions.map((_, i) => {
    const a = st.answers[i];
    if (st.phase === "question" && i === qi && !st.checked) return "current";
    if (!a) return st.phase === "results" || st.phase === "review" ? "skipped" : "todo";
    if ("skipped" in a) return "skipped";
    return a.correct ? "correct" : "wrong";
  });
  const answeredCount = st.answers.filter(Boolean).length;
  const counter =
    st.phase === "intro" ? `0 / ${n}` : st.phase === "question" ? `${Math.min(n, answeredCount + (st.checked ? 0 : 1))} / ${n}` : st.phase === "results" ? `${n} / ${n}` : "Review";

  const topAction =
    st.phase === "intro"
      ? { label: "Exit", href: quiz.moduleHref }
      : st.phase === "question"
        ? { label: "Save and exit", href: quiz.moduleHref }
        : st.phase === "results"
          ? { label: "Back to module", href: quiz.moduleHref }
          : { label: "Back to results", onClick: toResults };

  // Feedback meta: run of right answers ending at this one.
  let streak = 0;
  if (st.checked && currentRight) {
    for (let p = st.pos; p >= 0; p--) {
      if (isCorrect(st.answers[st.order[p]])) streak++;
      else break;
    }
  }
  const rightSoFar = st.answers.filter(isCorrect).length;
  const feedbackMeta = currentRight ? (streak >= 2 ? `${streak} in a row` : `${rightSoFar} of ${answeredCount} right`) : "Shows up again at the end";

  const optionStatus = (i: number): OptionStatus => {
    const picked = st.picked.includes(i);
    if (!st.checked) return picked ? "selected" : "idle";
    const inAnswer = q.answer.includes(i);
    if (inAnswer && picked) return "correct-picked";
    if (inAnswer && !currentRight) return "correct-missed";
    if (picked) return "wrong-picked";
    return "dimmed";
  };

  const hint = st.checked
    ? "↵ for next"
    : multi
      ? `Space to tick · ↵ to check`
      : st.picked.length
        ? "↵ to check"
        : `1–${q?.options.length ?? 4} to pick · ↵ to check`;

  const checkLabel = multi ? (st.picked.length === 0 ? "Check answers" : `Check ${st.picked.length} answer${st.picked.length > 1 ? "s" : ""}`) : "Check answer";

  return (
    <div className="flex min-h-dvh flex-col bg-window">
      <QuizTopBar course={quiz.course} title={quiz.title} segments={segments} counter={counter} action={topAction} />

      <main className="flex grow flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {st.phase === "intro" && (
            <motion.section key="intro" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="flex grow flex-col items-center justify-center px-4 py-12 sm:px-6 sm:pb-10">
              <QuizStart quiz={quiz} onStart={start} />
            </motion.section>
          )}

          {st.phase === "question" && q && (
            <motion.section
              key="question"
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className={cn("flex grow flex-col items-center px-4 pb-12 transition-[padding] duration-500 ease-out sm:px-6", st.checked ? "pt-8 md:pt-[88px]" : "pt-10 md:pt-[120px]")}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={q.id + st.pos}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="flex w-full max-w-[720px] flex-col gap-8"
                >
                  <div className="flex flex-col gap-[14px]">
                    <div className="flex items-center gap-[10px]">
                      <Eyebrow>Question {qi + 1}</Eyebrow>
                      <div className="size-[3px] shrink-0 rounded-[2px] bg-[var(--c-ink-4)]" />
                      <Eyebrow>{multi ? "Pick all that apply" : "Pick one"}</Eyebrow>
                    </div>
                    <h1 className="text-[20px] leading-[28px] tracking-[-0.015em] text-ink sm:text-[26px] sm:leading-[34px]">
                      <Rich text={q.prompt} variant="prompt" />
                    </h1>
                  </div>
                  <div role={multi ? "group" : "radiogroup"} aria-label="Answers" className="flex flex-col gap-[10px]">
                    {q.options.map((o, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.08 + i * 0.05 }}>
                        <QuizOptionRow index={i} option={o} multi={multi} status={optionStatus(i)} locked={st.checked} onPick={() => pick(i)} />
                      </motion.div>
                    ))}
                  </div>
                  <AnimatePresence>{st.checked && <QuizFeedback key="fb" question={q} correct={currentRight} meta={feedbackMeta} />}</AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}

          {st.phase === "results" && (
            <motion.section key="results" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="flex grow flex-col items-center justify-center px-4 py-12 sm:px-6 sm:pb-10">
              <QuizResults quiz={quiz} answers={st.answers} onReview={toReview} onRetake={start} />
            </motion.section>
          )}

          {st.phase === "review" && (
            <motion.section key="review" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="flex grow flex-col items-center px-4 pt-8 pb-10 sm:px-6 md:pt-16">
              <QuizReview quiz={quiz} answers={st.answers} />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {st.phase === "question" && q && (
        <QuizActionBar
          left={st.checked ? undefined : { label: "Skip for now", onClick: skip }}
          hint={hint}
          primary={
            st.checked
              ? { id: isLast ? "results" : "next", label: <>{isLast ? "See results" : "Next question"} <span aria-hidden>→</span></>, onClick: next }
              : { id: "check", label: checkLabel, onClick: check, disabled: st.picked.length === 0 }
          }
        />
      )}
      {st.phase === "review" && <QuizActionBar hint="New questions each time" primary={{ id: "retake", label: "Retake quiz", onClick: start }} />}
    </div>
  );
}
