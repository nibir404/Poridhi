/* Dummy data for the AI exam flow — mirrors Paper page "08 · AI exam · Dark". */

export type Tone = "ink" | "dim" | "accent" | "warm" | "green" | "comment";
/** A code line is a list of [text, tone] segments. */
export type CodeLine = [string, Tone][];

export const exam = {
  id: "users-and-groups",
  course: "Linux For DevOps",
  title: "Users and groups",
  subtitle: "Linux For DevOps · Module 1 checkpoint",
  crumb: "Linux For DevOps / Checkpoint after lab 03",
  host: "exam@team-setup",
  minutes: 30,
};

export const singleStates = [
  { value: "overview", label: "X01 · Overview · Ready" },
  { value: "locked", label: "X02 · Overview · Locked" },
  { value: "retake-waiting", label: "X03 · Retake waiting" },
  { value: "attempt-2", label: "X04 · Attempt 2 ready" },
  { value: "start-confirm", label: "X05 · Start confirm" },
  { value: "starting", label: "X06 · Starting machine" },
  { value: "build", label: "X07 · Build (first visit)" },
  { value: "checks", label: "X08 · Checks run" },
  { value: "chat", label: "X09 · AI Chat open" },
  { value: "reflect", label: "X10 · Reflect" },
  { value: "menu", label: "X11 · More menu" },
  { value: "report", label: "X12 · Report a problem" },
  { value: "warning", label: "X13 · 5 min warning" },
  { value: "back-online", label: "X14 · Back online" },
  { value: "end-early", label: "X15 · End exam early" },
  { value: "submit", label: "X16 · Submit review" },
  { value: "times-up", label: "X17 · Time's up" },
  { value: "canvas", label: "X22 · Design canvas" },
  { value: "grading", label: "X18 · Grading" },
  { value: "passed", label: "X19 · Result · Passed" },
  { value: "not-passed", label: "X20 · Result · Not passed" },
  { value: "review", label: "X21 · Review with AI comments" },
] as const;
export type SingleState = (typeof singleStates)[number]["value"];

export const multiStates = [
  { value: "overview", label: "MQ1 · Overview · 3 steps" },
  { value: "step-1", label: "MQ2 · Step 1 in progress" },
  { value: "step-passed", label: "MQ3 · Step passed · auto-advance" },
  { value: "checks", label: "MQ4 · Checks per step" },
  { value: "submit", label: "MQ5 · Submit · step 3 not started" },
  { value: "times-up", label: "MQ6 · Time's up · per step" },
  { value: "result", label: "MQ7 · Result · per step" },
  { value: "review", label: "MQ8 · Review · per step" },
] as const;
export type MultiState = (typeof multiStates)[number]["value"];

/* ------------------------------- Overview -------------------------------- */

export const overviewStats = [
  { label: "Time", value: "30 min" },
  { label: "Tasks", value: "1 project" },
  { label: "Pass mark", value: "70 / 100" },
  { label: "Level", value: "Beginner" },
];
export const multiOverviewStats = [
  { label: "Time", value: "45 min total" },
  { label: "Steps", value: "3, one machine" },
  { label: "Pass mark", value: "70 / 100" },
  { label: "Level", value: "Beginner" },
];

export const howItWorks = [
  { k: "01 · UNDERSTAND", t: "Read the task. Ask AI Chat to explain anything." },
  { k: "02 · BUILD", t: "Write code in the Puku editor, run it on the machine." },
  { k: "03 · CHECK", t: "Run the visible checks as often as you like." },
  { k: "04 · REFLECT", t: "Answer one question about a decision you made." },
];

export const scoring = [
  { label: "Machine checks · 6 visible, 4 hidden", pts: 60 },
  { label: "Code quality · read by AI", pts: 25 },
  { label: "Reflection · your reasoning", pts: 15 },
];

/* --------------------------------- Steps --------------------------------- */

export type StepKey = "accounts" | "sudo" | "cleanup" | "reflection";
export const steps: {
  key: Exclude<StepKey, "reflection">;
  name: string;
  long: string;
  desc: string;
  pts: number;
  title: string;
  lead: string;
  todo: { text: string; code?: string[] }[];
  total: number;
  now: number;
}[] = [
  {
    key: "accounts",
    name: "Accounts",
    long: "Accounts",
    desc: "Create the group, users and homes",
    pts: 35,
    title: "Create the team accounts",
    lead: "A group and two users, each with a home folder.",
    todo: [
      { text: "Create group {0}.", code: ["devs"] },
      { text: "Add users {0} and {1} to it.", code: ["alice", "bob"] },
      { text: "Give each a home with {0}.", code: [".bash_aliases"] },
      { text: "Make it safe to run twice." },
    ],
    total: 6,
    now: 4,
  },
  {
    key: "sudo",
    name: "Sudo rules",
    long: "Sudo rules",
    desc: "Limited sudo for one user",
    pts: 30,
    title: "Give alice limited sudo",
    lead: "alice restarts services. bob shouldn't touch root at all.",
    todo: [
      { text: "Let alice run {0} with sudo.", code: ["systemctl"] },
      { text: "Nothing else — not even other commands." },
      { text: "bob gets no sudo." },
      { text: "Add it to {0} and run it.", code: ["setup_team.sh"] },
    ],
    total: 4,
    now: 2,
  },
  {
    key: "cleanup",
    name: "Clean-up",
    long: "Clean-up job",
    desc: "Schedule a nightly cleanup",
    pts: 20,
    title: "Schedule a nightly clean-up",
    lead: "Old files pile up in /srv/team/tmp. Clear them every night, as bob.",
    todo: [
      { text: "Write {0} that deletes files older than 7 days.", code: ["cleanup.sh"] },
      { text: "Run it from bob's crontab at {0}.", code: ["02:00"] },
      { text: "Log each run to {0}.", code: ["/var/log/cleanup.log"] },
    ],
    total: 3,
    now: 0,
  },
];

export const singleTask = {
  meta: "1 task · 100 points · pass at 70",
  title: "Set up a team on a fresh server",
  lead: "A new team starts tomorrow. Script their accounts and run it on this machine.",
  todo: [
    { text: "Create group {0} with users {1} and {2}.", code: ["devs", "alice", "bob"] },
    { text: "Give every new home a {0} file.", code: [".bash_aliases"] },
    { text: "Let only alice use sudo, and only for {0}.", code: ["systemctl"] },
    { text: "Make it safe to run twice." },
  ],
};

export const examRules = [
  "One fresh machine. The timer started when it was ready.",
  "AI Chat in the editor is allowed. Prompts and accepted changes are part of the review.",
  "No other AI tools, no help from other people.",
  "Run the visible checks as often as you like — only your final machine state counts.",
  "At 0:00 we submit whatever you have. You can submit early any time.",
  "If something breaks on our side, report it — you'll get a fresh attempt.",
];

/* --------------------------------- Checks -------------------------------- */

export type Check = { name: string; id: string; pass: boolean; output?: string; time: string };

export const singleChecks: Check[] = [
  { name: "Group devs exists", id: "group_devs_exists", pass: true, time: "0.2s" },
  { name: "alice and bob are in devs", id: "users_in_devs", pass: true, time: "0.3s" },
  { name: "Homes have .bash_aliases", id: "skel_aliases_copied", pass: true, time: "0.2s" },
  { name: "sudoers file is valid", id: "sudoers_valid", pass: false, output: "visudo -c: /etc/sudoers.d/alice: bad permissions, should be mode 0440", time: "0.4s" },
  { name: "bob cannot use sudo", id: "bob_no_sudo", pass: true, time: "0.3s" },
  { name: "Second run changes nothing", id: "idempotent_second_run", pass: false, output: "useradd: user 'alice' already exists (exit 9)", time: "1.1s" },
];

export const stepChecks: Record<"accounts" | "sudo" | "cleanup", Check[]> = {
  accounts: [
    { name: "Group devs exists", id: "group_devs_exists", pass: true, time: "0.2s" },
    { name: "alice is in devs", id: "alice_in_devs", pass: true, time: "0.2s" },
    { name: "bob is in devs", id: "bob_in_devs", pass: true, time: "0.2s" },
    { name: "Homes exist", id: "homes_exist", pass: true, time: "0.1s" },
    { name: "Homes have .bash_aliases", id: "skel_aliases_copied", pass: false, output: "ls: /home/bob/.bash_aliases: No such file", time: "0.2s" },
    { name: "Second run changes nothing", id: "idempotent_second_run", pass: false, output: "groupadd: group 'devs' already exists", time: "1.0s" },
  ],
  sudo: [
    { name: "alice can run systemctl", id: "alice_systemctl", pass: true, time: "0.3s" },
    { name: "bob has no sudo", id: "bob_no_sudo", pass: true, time: "0.2s" },
    { name: "alice can't run anything else", id: "alice_only_systemctl", pass: false, output: "sudo -l -U alice: (ALL) ALL", time: "0.3s" },
    { name: "sudoers file is valid (0440)", id: "sudoers_mode_0440", pass: false, output: "stat: /etc/sudoers.d/alice mode 0644", time: "0.2s" },
  ],
  cleanup: [
    { name: "cleanup.sh exists and runs", id: "cleanup_runs", pass: false, output: "No such file: /srv/team/cleanup.sh", time: "0.1s" },
    { name: "Cron entry in bob's crontab", id: "cron_as_bob", pass: false, output: "crontab -u bob -l: no crontab for bob", time: "0.2s" },
    { name: "Log file is written", id: "cleanup_logs", pass: false, output: "/var/log/cleanup.log missing", time: "0.1s" },
  ],
};

/* ---------------------------------- Code --------------------------------- */

export const scriptLines: CodeLine[] = [
  [["#!/usr/bin/env bash", "comment"]],
  [["set -euo pipefail", "ink"]],
  [],
  [["# group first, so useradd can use it", "comment"]],
  [["getent", "accent"], [" group devs || ", "ink"], ["groupadd", "accent"], [" devs", "ink"]],
  [],
  [["cp skel/.bash_aliases /etc/skel/", "ink"]],
  [],
  [["for", "warm"], [" u ", "ink"], ["in", "warm"], [" alice bob; ", "ink"], ["do", "warm"]],
  [["  id ", "ink"], ['"$u"', "green"], [" &>/dev/null || ", "ink"], ["useradd", "accent"], [" -m -G devs ", "ink"], ['"$u"', "green"]],
  [["done", "warm"]],
  [],
  [["# alice: systemctl only", "comment"]],
  [["echo ", "ink"], ['"alice ALL=(root) /bin/systemctl"', "green"], [" \\", "ink"]],
  [["  > /etc/sudoers.d/alice", "ink"]],
];

export const chatPatch = ["chmod 0440 /etc/sudoers.d/alice", "visudo -cf /etc/sudoers.d/alice"];

export const terminalLines: { prompt?: boolean; text: string }[] = [
  { prompt: true, text: "sudo bash setup_team.sh" },
  { prompt: true, text: "id alice" },
  { text: "uid=1001(alice) gid=1001(alice) groups=1001(alice),1000(devs)" },
  { prompt: true, text: "ls -a /home/bob" },
  { text: ".  ..  .bash_aliases  .bashrc  .profile" },
];

/** Canned replies for the fake terminal. */
export const terminalReplies: Record<string, string[]> = {
  "id bob": ["uid=1002(bob) gid=1002(bob) groups=1002(bob),1000(devs)"],
  "id alice": ["uid=1001(alice) gid=1001(alice) groups=1001(alice),1000(devs)"],
  "sudo -l -u alice": ["User alice may run the following commands on team-setup:", "    (root) /bin/systemctl"],
  "ls /etc/sudoers.d": ["README  alice"],
  "stat -c %a /etc/sudoers.d/alice": ["644"],
  whoami: ["exam"],
  ls: ["REFLECTION.md  TASK.md  setup_team.sh  skel"],
  pwd: ["/home/exam"],
  clear: [],
  "sudo bash setup_team.sh": [],
};

/* ---------------------------------- Chat --------------------------------- */

export const chatThread = {
  question: "Why does the sudoers check fail? Don't rewrite the script, just explain.",
  answer: [
    "sudo ignores files in /etc/sudoers.d unless they are owned by root and mode 0440. {code} creates the file as 0644, so visudo rejects it.",
    "Set the mode right after writing it, and validate before you rely on it:",
  ],
  code: "echo >",
};

/* -------------------------------- Results -------------------------------- */

export type Breakdown = { label: string; score: number; max: number; tone: "success" | "warning" | "danger"; note: string; icon?: StepKey; highlight?: boolean };

export const resultPassed = {
  score: 86,
  tag: "PASSED",
  meta: "pass mark 70 · graded in 1m 48s",
  title: "Solid, safe script. One permission slip.",
  lead: "Every hidden check passed, even running it twice. That's your best score yet.",
  cta: "Continue to lab 04",
  reward: "+82 coins · streak now 7 days",
  breakdown: [
    { label: "Machine checks", score: 57, max: 60, tone: "success", note: "10 of 10 checks · −3 for a failed run before the fix" },
    { label: "Code quality", score: 18, max: 25, tone: "warning", note: "Clear and idempotent; no error message when not run as root" },
    { label: "Reflection", score: 11, max: 15, tone: "success", note: "Good reasoning on re-runs; skel overwrite noticed but not fixed" },
  ] as Breakdown[],
  takeaways: [
    { kind: "good", text: "Checking before creating (getent, id) made the script safe to re-run." },
    { kind: "good", text: "You used AI Chat to understand the error, not to write the fix. That's the right way." },
    { kind: "tip", text: "Write sudoers with {install -m 0440} so it's never readable by others, even for a second." },
  ],
  takeawayLink: "See it line by line in your code →",
  banner: { text: "Next in this module: labs 04–09, then the final AI exam and the AI interview.", action: "Open roadmap" },
};

export const resultFailed = {
  score: 54,
  tag: "NOT PASSED",
  meta: "pass mark 70 · 16 points short",
  title: "The users are there. The rules around them aren't yet.",
  lead: "Groups and homes were right, but sudo gave alice full root and a second run of the script failed. Both are fixable in one more go.",
  cta: "Retake opens in 22h",
  reward: "Attempt 2 of 2 · best score counts",
  breakdown: [
    { label: "Machine checks", score: 37, max: 60, tone: "warning", note: "6 of 10 checks · failed: sudo scope, re-run, sudoers mode, bob has no shell" },
    { label: "Code quality", score: 12, max: 25, tone: "danger", note: "Works once; no checks before creating, so it breaks on a second run" },
    { label: "Reflection", score: 5, max: 15, tone: "danger", note: "Short and didn't answer the question about running it twice" },
  ] as Breakdown[],
  takeaways: [
    { kind: "bad", text: "{alice ALL=(ALL) ALL} gives full root. Scope it to systemctl." },
    { kind: "bad", text: "useradd stops the script if the user exists. Check with {id} first." },
    { kind: "tip", text: "Read lab 03's section on sudoers.d, then redo task 3 in that lab — it uses the same rule. [Open lab 03]" },
  ],
  takeawayLink: "See your code with comments →",
  banner: { text: "We'll remind you when attempt 2 opens. You can keep doing labs 04–09 meanwhile.", action: "Remind me" },
};

export const resultMulti = {
  score: 79,
  tag: "PASSED",
  meta: "pass mark 70 · 3 steps · graded in 2m 10s",
  title: "Passed. Step 3 cost you the most.",
  lead: "Accounts and sudo were near perfect. The clean-up job ran, but as root instead of bob — that's the one thing to revisit.",
  cta: "Continue to lab 04",
  reward: "+79 coins · checkpoint badge",
  breakdown: [
    { label: "Accounts", score: 33, max: 35, tone: "success", note: "All checks · clean, re-runnable script", icon: "accounts" },
    { label: "Sudo rules", score: 26, max: 30, tone: "success", note: "All checks · file briefly world-readable", icon: "sudo" },
    { label: "Clean-up job", score: 9, max: 20, tone: "warning", note: "2 of 3 checks · cron runs as root, not as bob", icon: "cleanup", highlight: true },
    { label: "Reflection", score: 11, max: 15, tone: "success", note: "Good reasoning on re-runs", icon: "reflection" },
  ] as Breakdown[],
  takeaways: [
    { kind: "good", text: "Step 2: you used AI Chat to understand the error, not to write the fix." },
    { kind: "good", text: "Steps 1 and 2: checking before creating made both safe to re-run." },
    { kind: "tip", text: "Step 3: put the job in bob's crontab ({crontab -u bob}), not root's." },
  ],
  takeawayLink: "See each step line by line →",
  banner: resultPassed.banner,
};

/* --------------------------------- Review -------------------------------- */

export type ReviewBlock =
  | { type: "code"; lines: { n: number; text: string }[] }
  | { type: "comment"; id: string; lines: number[]; label: string; tone: "warning" | "success"; text: string; snippet?: string };

const reviewScript: ReviewBlock[] = [
  { type: "code", lines: [{ n: 4, text: "getent group devs || groupadd devs" }, { n: 5, text: "cp skel/.bash_aliases /etc/skel/" }] },
  { type: "comment", id: "c1", lines: [5], label: "Code quality · −3", tone: "warning", text: "This overwrites a file an admin may have edited. Copy only if it's missing: {cp -n}. You spotted this in your reflection — nice." },
  { type: "code", lines: [{ n: 7, text: "for u in alice bob; do" }, { n: 8, text: '  id "$u" &>/dev/null || useradd -m -G devs "$u"' }, { n: 9, text: "done" }] },
  { type: "comment", id: "c2", lines: [8], label: "Good", tone: "success", text: "Checking with id before useradd is what made the second run pass." },
  { type: "code", lines: [{ n: 11, text: 'echo "alice ALL=(root) /bin/systemctl" > /etc/sudoers.d/alice' }, { n: 12, text: "chmod 0440 /etc/sudoers.d/alice" }] },
  { type: "comment", id: "c3", lines: [11, 12], label: "Machine checks · −3", tone: "warning", text: "Between these two lines the file is readable by everyone. Write it in one step:", snippet: 'install -m 0440 /dev/stdin /etc/sudoers.d/alice <<< "alice ALL=(root) /bin/systemctl"' },
  { type: "code", lines: [{ n: 13, text: "visudo -cf /etc/sudoers.d/alice" }] },
];

const reviewReflection: ReviewBlock[] = [
  { type: "code", lines: [{ n: 1, text: "The first version used plain useradd, so a second run failed" }, { n: 2, text: 'with "user already exists" and stopped half way because of set -e.' }, { n: 3, text: "I now check each thing before creating it: getent for the group," }, { n: 4, text: "id for each user. The sudoers file is rewritten, not appended." }] },
  { type: "comment", id: "r1", lines: [3, 4], label: "Reflection · 11 / 15", tone: "success", text: "Clear reasoning about why the second run failed and what fixed it." },
  { type: "code", lines: [{ n: 6, text: "One thing I'd still change: the skel copy overwrites a file an" }, { n: 7, text: "admin may have edited." }] },
];

const reviewChat: ReviewBlock[] = [
  { type: "code", lines: [{ n: 1, text: "> Why does the sudoers check fail? Don't rewrite the script, just explain." }, { n: 2, text: "< sudo ignores files in /etc/sudoers.d unless they are mode 0440…" }] },
  { type: "comment", id: "h1", lines: [1], label: "Good", tone: "success", text: "Asking for an explanation, not a fix, is exactly how AI Chat should be used here." },
  { type: "code", lines: [{ n: 3, text: "> what does visudo -cf do" }, { n: 4, text: "> how do I test the script runs twice" }] },
];

const reviewCron: ReviewBlock[] = [
  { type: "code", lines: [{ n: 1, text: "#!/usr/bin/env bash" }, { n: 2, text: "find /srv/team/tmp -type f -mtime +7 -delete" }, { n: 3, text: 'echo "$(date -Is) cleaned" >> /var/log/cleanup.log' }] },
  { type: "code", lines: [{ n: 5, text: '(crontab -l; echo "0 2 * * * /srv/team/cleanup.sh") | crontab -' }] },
  { type: "comment", id: "m1", lines: [5], label: "Machine checks · −8", tone: "warning", text: "This runs as root because the script itself runs as root. Install it in bob's crontab:", snippet: '(crontab -u bob -l; echo "0 2 * * * /srv/team/cleanup.sh") | crontab -u bob -' },
  { type: "comment", id: "m2", lines: [3], label: "Code quality · −3", tone: "warning", text: "bob can't write to /var/log by default. Create the log file once and chown it to bob." },
];

export const reviewFiles = [
  { key: "script", name: "setup_team.sh", count: "2", tone: "warning" as const, blocks: reviewScript },
  { key: "reflection", name: "REFLECTION.md", count: "1", tone: "warning" as const, blocks: reviewReflection },
  { key: "chat", name: "AI Chat history", count: "3 prompts", tone: "dim" as const, blocks: reviewChat },
  { key: "checks", name: "Check results", count: "10/10", tone: "success" as const, blocks: [] as ReviewBlock[] },
];

export const reviewSteps = [
  { key: "accounts", name: "1 · Accounts", short: "Q1 Accounts", count: "1", blocks: reviewScript.slice(0, 4) },
  { key: "sudo", name: "2 · Sudo rules", short: "Q2 Sudo rules", count: "1", blocks: reviewScript.slice(4) },
  { key: "cleanup", name: "3 · Clean-up", short: "Q3 Clean-up", count: "2", blocks: reviewCron },
  { key: "reflection", name: "Reflection", short: "Reflection", count: "1", blocks: reviewReflection },
];

export const gradingSteps = [
  { label: "Visible checks re-run", result: "6 / 6" },
  { label: "Hidden checks", result: "4 / 4" },
  { label: "Reading your code and AI Chat history", result: "done" },
  { label: "Reading your reflection", result: "done" },
];

export const reflectionPrompt =
  "Your script runs as root. What would go wrong if someone ran it twice by mistake, and how did you make that safe?";
export const reflectionDraft = [
  'The first version used plain useradd, so a second run failed with "user already exists" and stopped half way because of set -e. I now check each thing before creating it: getent for the group, id for each user. The sudoers file is rewritten, not appended, so it never duplicates, and visudo validates it before it counts.',
  "One thing I'd still change: the skel copy overwrites a file an admin may have edited",
].join("\n\n");
