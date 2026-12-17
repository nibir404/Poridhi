import { quizSeeds, type Quiz, type QuizState, type QuizTopic } from "@/data/quiz";

export type Answer = { picked: number[]; correct: boolean } | { skipped: true };
export type Phase = "intro" | "question" | "results" | "review";

export type PlayerState = {
  phase: Phase;
  /** Queue of question indexes. Skipped ones are pushed to the end once. */
  order: number[];
  pos: number;
  answers: (Answer | undefined)[];
  picked: number[];
  checked: boolean;
  requeued: number[];
};

export function isRight(quiz: Quiz, qi: number, picked: number[]) {
  const a = quiz.questions[qi].answer;
  return picked.length === a.length && a.every((x) => picked.includes(x));
}

export function isCorrect(a: Answer | undefined): boolean {
  return !!a && "correct" in a && a.correct;
}

function firstWrong(quiz: Quiz, qi: number) {
  const q = quiz.questions[qi];
  return q.options.findIndex((_, i) => !q.answer.includes(i));
}

function fromHistory(quiz: Quiz, history: readonly string[]): Answer[] {
  return history.map((h, i) => (h === "c" ? { picked: [...quiz.questions[i].answer], correct: true } : { picked: [firstWrong(quiz, i)], correct: false }));
}

export function fresh(quiz: Quiz, phase: Phase = "intro"): PlayerState {
  return { phase, order: quiz.questions.map((_, i) => i), pos: 0, answers: quiz.questions.map(() => undefined), picked: [], checked: false, requeued: [] };
}

/** Builds the player state for each designed artboard (Q01–Q09). */
export function seed(quiz: Quiz, state: QuizState): PlayerState {
  const base = fresh(quiz);
  const n = quiz.questions.length;
  const pad = (a: Answer[]) => [...a, ...Array<undefined>(Math.max(0, n - a.length)).fill(undefined)];
  switch (state) {
    case "question":
    case "picked":
    case "correct":
    case "wrong": {
      const { index, history } = quizSeeds.question;
      const answers: (Answer | undefined)[] = pad(fromHistory(quiz, history));
      let picked: number[] = [];
      let checked = false;
      if (state === "picked" || state === "correct") picked = [...quiz.questions[index].answer];
      if (state === "wrong") picked = [firstWrong(quiz, index)];
      if (state === "correct" || state === "wrong") {
        checked = true;
        answers[index] = { picked, correct: state === "correct" };
      }
      return { ...base, phase: "question", pos: index, answers, picked, checked };
    }
    case "multi": {
      const { index, history, picked } = quizSeeds.multi;
      return { ...base, phase: "question", pos: index, answers: pad(fromHistory(quiz, history)), picked: [...picked] };
    }
    case "passed":
      return { ...base, phase: "results", pos: n - 1, answers: fromHistory(quiz, quizSeeds.passed) };
    case "not-passed":
      return { ...base, phase: "results", pos: n - 1, answers: fromHistory(quiz, quizSeeds.notPassed) };
    case "review":
      return { ...base, phase: "review", pos: n - 1, answers: fromHistory(quiz, quizSeeds.notPassed) };
    default:
      return base;
  }
}

export function score(answers: (Answer | undefined)[]) {
  return answers.filter(isCorrect).length;
}

/** Topics behind the misses, most-missed first. */
export function weakTopics(quiz: Quiz, answers: (Answer | undefined)[]): QuizTopic[] {
  const map = new Map<string, { topic: QuizTopic; count: number; first: number }>();
  answers.forEach((a, i) => {
    if (isCorrect(a)) return;
    const t = quiz.questions[i].topic;
    const cur = map.get(t.label);
    if (cur) cur.count++;
    else map.set(t.label, { topic: t, count: 1, first: i });
  });
  return [...map.values()].sort((a, b) => b.count - a.count || a.first - b.first).map((v) => v.topic);
}

const words = ["none", "one", "two", "three"];

export function resultCopy(quiz: Quiz, answers: (Answer | undefined)[]) {
  const s = score(answers);
  const missed = answers.length - s;
  const weak = weakTopics(quiz, answers);
  if (s >= quiz.passMark) {
    if (missed === 0) return `${quiz.title}, done. Clean sweep, every answer right.`;
    const w = words[missed] ?? String(missed);
    return `${quiz.title}, done. You missed ${w} on ${weak[0].phrase}, worth a second look.`;
  }
  const lead = s >= quiz.passMark - 2 ? "Close." : "Not there yet.";
  return `${lead} Most misses were about ${weak[0]?.phrase ?? "the basics"}. A five minute refresher on ${weak[0]?.lab ?? "the labs"} usually fixes it.`;
}
