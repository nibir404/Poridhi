/* Dummy data for the AI interview flow (Paper page "07 · AI interview · Dark"). */

export type InterviewState =
  | "overview"
  | "locked"
  | "mic-check"
  | "how-to-answer"
  | "recording"
  | "review"
  | "feedback"
  | "typing"
  | "terminal"
  | "feedback-error"
  | "finish"
  | "processing"
  | "passed"
  | "try-again"
  | "answers";

export const INTERVIEW_STATES: { value: InterviewState; label: string }[] = [
  { value: "overview", label: "I01 · Overview · Ready" },
  { value: "locked", label: "I02 · Overview · Locked" },
  { value: "mic-check", label: "I03 · Mic check" },
  { value: "how-to-answer", label: "I04 · How to answer" },
  { value: "recording", label: "I05 · Answering out loud" },
  { value: "review", label: "I06 · Your answer · review" },
  { value: "feedback", label: "I07 · Feedback" },
  { value: "typing", label: "I08 · Typing instead" },
  { value: "terminal", label: "I09 · Terminal open" },
  { value: "feedback-error", label: "I10 · Feedback didn't load" },
  { value: "finish", label: "I11 · Finish interview" },
  { value: "processing", label: "I12 · Putting results together" },
  { value: "passed", label: "I13 · Result · Passed" },
  { value: "try-again", label: "I14 · Result · Try again" },
  { value: "answers", label: "I15 · Your answers + board" },
];

export const WORKSPACE_STATES: InterviewState[] = ["how-to-answer", "recording", "review", "feedback", "typing", "terminal", "feedback-error", "finish"];

export const interview = {
  id: "url-shortener",
  course: "Linux For DevOps",
  title: "Design a URL shortener",
  tag: "AI INTERVIEW · FINAL STEP",
  intro: "A system design interview in 5 stages. Sketch on a whiteboard, explain it out loud, and get feedback after every question.",
  facts: [
    { label: "Time", value: "~45 min" },
    { label: "Questions", value: "15 in 5 stages" },
    { label: "Pass mark", value: "70 / 100" },
    { label: "Answer by", value: "Voice or typing" },
  ],
  steps: [
    { n: "01", k: "READ", text: "Read the question and the tips on how to answer." },
    { n: "02", k: "SKETCH", text: "Draw boxes and arrows on the shared whiteboard." },
    { n: "03", k: "EXPLAIN", text: "Talk it through for up to 2 minutes, or type it." },
    { n: "04", k: "FEEDBACK", text: "See what you missed, retry or move on." },
  ],
  stageGroups: [
    { name: "Requirements · Core entities · API design", q: 7 },
    { name: "High-level design", q: 4 },
    { name: "Deep dive · scale, caching, failure", q: 4 },
  ],
  timeLeft: 18 * 60 + 24,
};

/** Workspace stage tabs. */
export const stages = [
  { name: "Requirements", done: true },
  { name: "Core entities", done: true },
  { name: "API design", done: true },
  { name: "High-level design", current: "2/4" },
  { name: "Deep dive" },
] as const;

/** 15 question segments: done · warn (answered, no feedback) · current · todo. */
export type SegmentTone = "done" | "warn" | "current" | "todo";
export const segments: SegmentTone[] = ["done", "done", "done", "done", "warn", "done", "done", "current", "todo", "todo", "todo", "todo", "todo", "todo", "todo"];

export const question = {
  index: 8,
  total: 15,
  stage: "High-level design",
  text: "How will users be redirected from a short URL to the original long URL?",
  hint: "Draw it on the whiteboard, then explain it out loud.",
  aimFor: "The simplest design that meets the requirement. You'll add detail in the deep-dive questions.",
  cover: ["What happens when someone opens the short link", "Where the short → long mapping is looked up", "Which HTTP response sends them on, and why"],
  spend: "Spend about 3 minutes here",
  transcript:
    "“When someone opens the short link, the browser hits the redirect service with the code. The service checks the cache first, and if it's not there it reads the database, then puts it in the cache. Then it sends back a redirect with the long URL in the Location header…”",
  transcriptLength: "1:42",
  typed: "The browser calls GET /abc123 on the redirect service. It looks the code up in Redis, falls back to Postgres on a miss, and returns 302 with Location set to the long URL",
  feedback: {
    verdict: "Partly there",
    summary: "2 of 3 points covered",
    covered: ["The lookup path: cache first, database on a miss, then fill the cache", "Sending the long URL back in the Location header"],
    missing: ["Which status code, and why. 301 is cached by browsers (fast, but you lose click counts); 302 hits your service every time."],
  },
};

export type BoardTone = "accent" | "success" | "warning" | "neutral";
export type BoardShape = "rect" | "circle" | "diamond" | "text";
export type BoardNode = { id: string; x: number; y: number; w: number; h: number; label: string; sub?: string; mono?: boolean; tone: BoardTone; shape?: BoardShape };
export type BoardEdge = { from: string; to: string; dy?: number; kind?: "solid" | "return"; label?: string };

/** Diagram in a 780×420 world, exactly as on the Paper board. */
export const boardNodes: BoardNode[] = [
  { id: "browser", x: 20, y: 170, w: 130, h: 64, label: "Browser", tone: "accent" },
  { id: "redirect", x: 270, y: 170, w: 160, h: 64, label: "Redirect service", sub: "GET /:code", mono: true, tone: "success" },
  { id: "cache", x: 560, y: 78, w: 160, h: 64, label: "Cache", sub: "code → long URL", tone: "warning" },
  { id: "db", x: 560, y: 258, w: 160, h: 64, label: "Database", sub: "on cache miss", tone: "warning" },
];

export const boardEdges: BoardEdge[] = [
  { from: "browser", to: "redirect" },
  { from: "redirect", to: "cache", dy: -12 },
  { from: "redirect", to: "db", dy: 12 },
  { from: "redirect", to: "browser", kind: "return", label: "302 · Location: long URL" },
];

export const terminalLines = [
  { prompt: true, text: "curl -sI http://localhost:8080/abc123" },
  { text: "HTTP/1.1 302 Found" },
  { text: "Location: https://poridhi.io/labs/linux-for-devops/users-and-groups" },
  { text: "Cache-Control: private, max-age=90" },
];

export const finishSummary = [
  { icon: "check", label: "Answered", value: "8" },
  { icon: "warn", label: "Answered, no feedback yet", value: "Q5" },
  { icon: "empty", label: "Not answered · scores 0", value: "Q9–Q15" },
] as const;

export const processingSteps = [
  { label: "Collecting your 15 answers and board", meta: "15 / 15" },
  { label: "Scoring each stage", meta: "done" },
  { label: "Checking the one answer that had no feedback (Q5)", meta: "…" },
  { label: "Writing your summary" },
];

export type ResultData = {
  passed: boolean;
  score: number;
  badge: string;
  meta: string;
  headline: string;
  body: string;
  cta: string;
  ctaNote: string;
  stages: { name: string; score: string; pct: number; tone: "success" | "warning" | "danger"; note: string }[];
  asideTitle: string;
  aside: { icon: "check" | "plus" | "x"; text: string }[];
  banner: { text: string; action: string };
};

export const results: Record<"passed" | "try-again", ResultData> = {
  passed: {
    passed: true,
    score: 78,
    badge: "PASSED",
    meta: "pass mark 70 · 38 min",
    headline: "Solid design. Go deeper on scale.",
    body: "Requirements and API were sharp. The deep dive cost points: you named a cache but not what happens when it fills up.",
    cta: "Module done — open Docker",
    ctaNote: "+50 coins · skill added to your profile",
    stages: [
      { name: "Requirements, entities, API", score: "33 / 35", pct: 95, tone: "success", note: "7 questions · clear scope, good read/write estimate" },
      { name: "High-level design", score: "25 / 30", pct: 83, tone: "success", note: "4 questions · clean diagram, 301 vs 302 picked up on retry" },
      { name: "Deep dive", score: "20 / 35", pct: 57, tone: "warning", note: "4 questions · cache eviction and hot keys missing" },
    ],
    asideTitle: "What to take away",
    aside: [
      { icon: "check", text: "Best answer: generating short codes without collisions." },
      { icon: "check", text: "Your board matched what you said every time." },
      { icon: "plus", text: "Next time say what breaks first at 10× traffic, and how you'd notice." },
    ],
    banner: { text: "Module 1 complete. Next: Docker · 30 labs.", action: "Open roadmap" },
  },
  "try-again": {
    passed: false,
    score: 58,
    badge: "TRY AGAIN",
    meta: "pass mark 70 · 12 short",
    headline: "Good start. The design stopped at the boxes.",
    body: "You covered the requirements well, but most design answers named parts without saying how data moves between them. You skipped 4 deep-dive questions.",
    cta: "Retake opens in 24h",
    ctaNote: "Attempt 1 of 2 · best score counts",
    stages: [
      { name: "Requirements, entities, API", score: "29 / 35", pct: 42, tone: "danger", note: "Clear scope; API was missing error cases" },
      { name: "High-level design", score: "19 / 30", pct: 68, tone: "warning", note: "Boxes were right, the flow between them wasn't explained" },
      { name: "Deep dive", score: "10 / 35", pct: 46, tone: "danger", note: "4 of 4 questions skipped when time ran low" },
    ],
    asideTitle: "Practise before you retake",
    aside: [
      { icon: "x", text: "For each box, say what comes in, what goes out, and where it's stored." },
      { icon: "x", text: "Leave 10 minutes for the deep dive. It's worth the most." },
      { icon: "plus", text: "Try the sample question on caching. It isn't scored and gives feedback like the real one. Practise it" },
    ],
    banner: { text: "Your labs and exam score are kept. Only the interview needs another go.", action: "Remind me" },
  },
};

export type AnswerAttempt = { label: string; score: string; scoreTone: "success" | "warning"; prompt: string; audio?: { duration: number; attempt: number }; answer?: string; note: { title: string; tone: "success" | "warning"; text: string } };

export const answerList = [
  {
    id: "q8",
    name: "Q8 · Redirect flow",
    score: "7/8",
    stage: "HIGH-LEVEL DESIGN",
    attempts: [
      {
        label: "QUESTION 8 · HIGH-LEVEL DESIGN",
        score: "7 / 8 · 2 attempts",
        scoreTone: "success",
        prompt: "How will users be redirected from a short URL to the original long URL?",
        audio: { duration: 102, attempt: 2 },
        answer:
          "“The browser hits the redirect service with the code. It checks the cache, falls back to the database, then returns a 302 with the long URL in Location, so every click reaches us and we can count it.”",
        note: { title: "Strong answer", tone: "success", text: "Clear lookup path, and on the retry you explained why 302 over 301. Your board showed the same flow." },
      },
      {
        label: "ATTEMPT 1",
        score: "5 / 8",
        scoreTone: "warning",
        prompt: "First try: the same flow, but no status code",
        note: { title: "What changed", tone: "warning", text: "You added the 301 vs 302 trade-off after feedback. Only your best attempt counts." },
      },
    ] as AnswerAttempt[],
  },
  {
    id: "q9",
    name: "Q9 · Creating a link",
    score: "8/8",
    stage: "HIGH-LEVEL DESIGN",
    attempts: [
      {
        label: "QUESTION 9 · HIGH-LEVEL DESIGN",
        score: "8 / 8 · 1 attempt",
        scoreTone: "success",
        prompt: "Walk through what happens when a user creates a new short link.",
        audio: { duration: 88, attempt: 1 },
        answer: "“The API validates the long URL, asks the ID service for the next code, writes code and URL to the database, and returns the short link. The cache fills on first read.”",
        note: { title: "Strong answer", tone: "success", text: "You kept the write path simple and said why the cache fills lazily." },
      },
    ] as AnswerAttempt[],
  },
  {
    id: "q10",
    name: "Q10 · Where codes come from",
    score: "6/7",
    stage: "HIGH-LEVEL DESIGN",
    attempts: [
      {
        label: "QUESTION 10 · HIGH-LEVEL DESIGN",
        score: "6 / 7 · 1 attempt",
        scoreTone: "success",
        prompt: "How do you generate short codes without collisions?",
        audio: { duration: 95, attempt: 1 },
        answer: "“A counter per range, handed out in blocks of a thousand, then base62-encoded. Each app server grabs a block so they never clash.”",
        note: { title: "Strong answer", tone: "success", text: "Range allocation is the right call. Mention what happens to unused codes when a server dies." },
      },
    ] as AnswerAttempt[],
  },
  {
    id: "q11",
    name: "Q11 · Storage choice",
    score: "4/7",
    stage: "HIGH-LEVEL DESIGN",
    attempts: [
      {
        label: "QUESTION 11 · HIGH-LEVEL DESIGN",
        score: "4 / 7 · 1 attempt",
        scoreTone: "warning",
        prompt: "Which database would you pick for the mappings, and why?",
        audio: { duration: 64, attempt: 1 },
        answer: "“Postgres, because we know it and it's reliable.”",
        note: { title: "What was missing", tone: "warning", text: "Say what the access pattern is: tiny rows, read-heavy, lookups by key. That is why a key-value store also fits." },
      },
    ] as AnswerAttempt[],
  },
];

export const stageTotals = [
  { name: "Requirements → API", score: 33 },
  { name: "High-level design", score: 25 },
  { name: "Deep dive", score: 20 },
];

export const micDevices = ["MacBook Pro Microphone", "AirPods Pro", "External USB Mic"];

export function fmtClock(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}
