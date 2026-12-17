/**
 * Quiz dummy data (Paper page "06 · Lab flow · Dark", artboards Q01–Q09).
 * Inline code in prompts and notes is written with `backticks` and rendered in TX-02.
 */

export type QuizTopic = {
  /** Row title in "Worth a second look". */
  label: string;
  /** Lowercase phrase used in result copy, e.g. "primary groups". */
  phrase: string;
  kind: "lab" | "class";
  /** "Lab 03 · step 4" / "Class · 12:40" */
  ref: string;
  /** Short lab name for the refresher line, e.g. "lab 03". */
  lab: string;
  href: string;
};

export type QuizOption = { text: string; mono?: boolean };

export type QuizQuestion = {
  id: string;
  kind: "single" | "multi";
  prompt: string;
  /** One-line version for the review list. */
  short: string;
  options: QuizOption[];
  /** Indexes of the right options. */
  answer: number[];
  explainRight: string;
  explainWrong: string;
  source: { lab: string; title: string; href: string };
  topic: QuizTopic;
};

export type Quiz = {
  id: string;
  course: string;
  title: string;
  eyebrow: string;
  blurb: string;
  passMark: number;
  coins: number;
  moduleHref: string;
  next: { label: string; href: string };
  moduleProgress: { done: number; total: number };
  questions: QuizQuestion[];
};

/* --------------------------------- Users and groups -------------------------------- */

const ugTopics = {
  flags: { label: "usermod -a vs -G", phrase: "group flags", kind: "lab", ref: "Lab 03 · step 4", lab: "lab 03", href: "/app/labs/user-and-group-management" },
  primary: { label: "Primary vs extra groups", phrase: "primary groups", kind: "class", ref: "Class · 12:40", lab: "lab 03", href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" },
  groupFile: { label: "What /etc/group stores", phrase: "/etc/group", kind: "lab", ref: "Lab 01 · step 6", lab: "lab 01", href: "/app/labs/linux-users-basics" },
  skel: { label: "What /etc/skel copies", phrase: "home directories", kind: "lab", ref: "Lab 02 · step 3", lab: "lab 02", href: "/app/labs/creating-users" },
} satisfies Record<string, QuizTopic>;

const lab01 = { lab: "lab 01", title: "Linux Users Basics", href: "/app/labs/linux-users-basics" };
const lab02 = { lab: "lab 02", title: "Creating and Removing Users", href: "/app/labs/creating-users" };
const lab03 = { lab: "lab 03", title: "Linux User and Group Management", href: "/app/labs/user-and-group-management" };

const usersAndGroups: Quiz = {
  id: "users-and-groups",
  course: "Linux For DevOps",
  title: "Users and groups",
  eyebrow: "MCQ · After lab 03",
  blurb: "10 quick questions on what you just did in labs 01–03. About 8 minutes.",
  passMark: 7,
  coins: 10,
  moduleHref: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress",
  next: { label: "Managing Sudo Access", href: "/app/labs/managing-sudo-access" },
  moduleProgress: { done: 5, total: 10 },
  questions: [
    {
      id: "ug-1",
      kind: "single",
      prompt: "Which command shows the numeric user ID of the current user?",
      short: "Which command shows your numeric user ID?",
      options: [{ text: "id -u", mono: true }, { text: "whoami", mono: true }, { text: "echo $USER", mono: true }, { text: "groups", mono: true }],
      answer: [0],
      explainRight: "`id -u` prints only the UID. `whoami` gives the name, not the number.",
      explainWrong: "`whoami` and `$USER` give the name. `id -u` prints the numeric UID.",
      source: lab01,
      topic: ugTopics.groupFile,
    },
    {
      id: "ug-2",
      kind: "single",
      prompt: "Which file lists every group on the system?",
      short: "Which file lists every group on the system?",
      options: [{ text: "/etc/passwd", mono: true }, { text: "/etc/group", mono: true }, { text: "/etc/shadow", mono: true }, { text: "/etc/gshadow", mono: true }],
      answer: [1],
      explainRight: "Every group and its members live in `/etc/group`, one line each.",
      explainWrong: "passwd holds users. Groups and their members live in /etc/group.",
      source: lab01,
      topic: ugTopics.groupFile,
    },
    {
      id: "ug-3",
      kind: "single",
      prompt: "A new file is created by alice. Which group owns it by default?",
      short: "Which group owns a new file by default?",
      options: [{ text: "Her primary group" }, { text: "Every group she is in" }, { text: "The root group" }, { text: "The group of the parent folder, always" }],
      answer: [0],
      explainRight: "New files take the creator's primary group unless the folder has the setgid bit.",
      explainWrong: "New files get the creator's primary group. Extra groups only grant access.",
      source: lab03,
      topic: ugTopics.primary,
    },
    {
      id: "ug-4",
      kind: "single",
      prompt: "alice is already in the `docker` group. Which command adds her to `devs` without removing her from `docker`?",
      short: "Which command adds alice to devs without removing docker?",
      options: [{ text: "usermod -G devs alice", mono: true }, { text: "usermod -aG devs alice", mono: true }, { text: "groupadd devs alice", mono: true }, { text: "useradd -g devs alice", mono: true }],
      answer: [1],
      explainRight: "`-a` means append. Without it, `-G` replaces every extra group, so alice would drop out of docker.",
      explainWrong: "`-G` on its own replaces alice's extra groups, so she'd lose docker. Add `-a` to append instead.",
      source: lab03,
      topic: ugTopics.flags,
    },
    {
      id: "ug-5",
      kind: "single",
      prompt: "Which command creates a new group called `devs`?",
      short: "Which command creates the devs group?",
      options: [{ text: "groupadd devs", mono: true }, { text: "addgroup -u devs", mono: true }, { text: "usermod -n devs", mono: true }, { text: "newgrp devs", mono: true }],
      answer: [0],
      explainRight: "`groupadd` writes a new line to `/etc/group`. `newgrp` only switches your current group.",
      explainWrong: "`newgrp` switches your active group. `groupadd devs` is what creates it.",
      source: lab03,
      topic: ugTopics.flags,
    },
    {
      id: "ug-6",
      kind: "single",
      prompt: "What does a user's primary group control?",
      short: "What does a user's primary group control?",
      options: [{ text: "Which group owns the files they create" }, { text: "Whether they can use sudo" }, { text: "Their login shell" }, { text: "Which folder is their home" }],
      answer: [0],
      explainRight: "The primary group becomes the group owner of new files and folders.",
      explainWrong: "sudo comes from sudoers, the shell from /etc/passwd. The primary group sets file group ownership.",
      source: lab03,
      topic: ugTopics.primary,
    },
    {
      id: "ug-7",
      kind: "multi",
      prompt: "You run `useradd -m dev1`. What ends up in `/home/dev1`?",
      short: "What does useradd -m put in the new home?",
      options: [{ text: "A copy of .bashrc from /etc/skel" }, { text: "A copy of .profile from /etc/skel" }, { text: "A copy of /etc/passwd" }, { text: "SSH keys for dev1" }],
      answer: [0, 1],
      explainRight: "`-m` copies everything in `/etc/skel` into the new home. No keys, no system files.",
      explainWrong: "Only the files from `/etc/skel` are copied. SSH keys are added later, by you.",
      source: lab02,
      topic: ugTopics.skel,
    },
    {
      id: "ug-8",
      kind: "single",
      prompt: "Which `useradd` flag creates the home directory?",
      short: "Which flag creates the home directory?",
      options: [{ text: "-m", mono: true }, { text: "-d", mono: true }, { text: "-h", mono: true }, { text: "-k", mono: true }],
      answer: [0],
      explainRight: "`-m` makes the home folder. `-d` only sets the path.",
      explainWrong: "`-d` only sets the path, it does not create it. `-m` makes the folder.",
      source: lab02,
      topic: ugTopics.flags,
    },
    {
      id: "ug-9",
      kind: "single",
      prompt: "Which command deletes user `dev1` and their home directory?",
      short: "Which command removes a user and their home?",
      options: [{ text: "userdel -r dev1", mono: true }, { text: "userdel dev1", mono: true }, { text: "rm -rf /home/dev1", mono: true }, { text: "usermod -L dev1", mono: true }],
      answer: [0],
      explainRight: "`-r` removes the home folder and mail spool together with the account.",
      explainWrong: "Plain `userdel` keeps the home folder. `-r` removes both.",
      source: lab02,
      topic: ugTopics.skel,
    },
    {
      id: "ug-10",
      kind: "single",
      prompt: "How do you see every group `alice` belongs to?",
      short: "How do you see every group alice belongs to?",
      options: [{ text: "groups alice", mono: true }, { text: "cat /etc/passwd | grep alice", mono: true }, { text: "id -g alice", mono: true }, { text: "whoami alice", mono: true }],
      answer: [0],
      explainRight: "`groups alice` lists the primary group and every extra group.",
      explainWrong: "`id -g` shows only the primary group. `groups alice` lists all of them.",
      source: lab03,
      topic: ugTopics.primary,
    },
  ],
};

/* ------------------------------------ Processes ------------------------------------ */

const pTopics = {
  signals: { label: "SIGTERM vs SIGKILL", phrase: "signals", kind: "lab", ref: "Lab 05 · step 3", lab: "lab 05", href: "/app/labs/signals-and-kill" },
  ps: { label: "Reading ps aux columns", phrase: "ps output", kind: "lab", ref: "Lab 04 · step 2", lab: "lab 04", href: "/app/labs/inspecting-processes" },
  jobs: { label: "Foreground and background jobs", phrase: "job control", kind: "class", ref: "Class · 08:15", lab: "lab 06", href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" },
  states: { label: "Process states and zombies", phrase: "process states", kind: "class", ref: "Class · 17:30", lab: "lab 04", href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" },
} satisfies Record<string, QuizTopic>;

const lab04 = { lab: "lab 04", title: "Inspecting Processes", href: "/app/labs/inspecting-processes" };
const lab05 = { lab: "lab 05", title: "Signals and kill", href: "/app/labs/signals-and-kill" };
const lab06 = { lab: "lab 06", title: "Job Control and nice", href: "/app/labs/job-control" };

const processes: Quiz = {
  id: "processes",
  course: "Linux For DevOps",
  title: "Processes",
  eyebrow: "MCQ · After lab 06",
  blurb: "10 quick questions on what you just did in labs 04–06. About 8 minutes.",
  passMark: 7,
  coins: 10,
  moduleHref: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress",
  next: { label: "Systemd Services", href: "/app/labs/systemd-services" },
  moduleProgress: { done: 7, total: 10 },
  questions: [
    {
      id: "p-1",
      kind: "single",
      prompt: "Which command shows every process on the system, with its owner?",
      short: "Which command lists every process with its owner?",
      options: [{ text: "ps aux", mono: true }, { text: "ps", mono: true }, { text: "jobs -l", mono: true }, { text: "top -u", mono: true }],
      answer: [0],
      explainRight: "`ps aux` lists all users' processes, including ones without a terminal.",
      explainWrong: "Plain `ps` only shows your current shell. `ps aux` shows everything.",
      source: lab04,
      topic: pTopics.ps,
    },
    {
      id: "p-2",
      kind: "single",
      prompt: "In `ps aux`, which column holds the process ID?",
      short: "Which ps aux column holds the process ID?",
      options: [{ text: "PID", mono: true }, { text: "TTY", mono: true }, { text: "STAT", mono: true }, { text: "VSZ", mono: true }],
      answer: [0],
      explainRight: "PID is the second column, right after USER.",
      explainWrong: "STAT is the state, VSZ the virtual memory. The ID is PID.",
      source: lab04,
      topic: pTopics.ps,
    },
    {
      id: "p-3",
      kind: "single",
      prompt: "A process shows `Z` in the STAT column. What does that mean?",
      short: "What does a Z in STAT mean?",
      options: [{ text: "It finished, but its parent hasn't collected it" }, { text: "It is sleeping and can be woken" }, { text: "It was stopped with Ctrl+Z" }, { text: "It is using the most CPU" }],
      answer: [0],
      explainRight: "A zombie is done running. It waits for the parent to read its exit code.",
      explainWrong: "Ctrl+Z gives `T` (stopped). `Z` is a zombie: finished, not yet reaped by the parent.",
      source: lab04,
      topic: pTopics.states,
    },
    {
      id: "p-4",
      kind: "single",
      prompt: "nginx with PID `4211` won't stop with a plain `kill`. Which command ends it right away, with no chance to clean up?",
      short: "Which command force-kills PID 4211?",
      options: [{ text: "kill -15 4211", mono: true }, { text: "kill -9 4211", mono: true }, { text: "kill -1 4211", mono: true }, { text: "kill -STOP 4211", mono: true }],
      answer: [1],
      explainRight: "`-9` is SIGKILL. The kernel ends the process, it never gets to run cleanup code.",
      explainWrong: "`-15` is SIGTERM, the polite ask that already failed. `-9` (SIGKILL) can't be ignored.",
      source: lab05,
      topic: pTopics.signals,
    },
    {
      id: "p-5",
      kind: "single",
      prompt: "Which signal does `kill` send when you give it no number?",
      short: "Which signal does plain kill send?",
      options: [{ text: "SIGTERM (15)", mono: true }, { text: "SIGKILL (9)", mono: true }, { text: "SIGHUP (1)", mono: true }, { text: "SIGINT (2)", mono: true }],
      answer: [0],
      explainRight: "Plain `kill` sends SIGTERM, which a process can catch to shut down cleanly.",
      explainWrong: "The default is SIGTERM (15). SIGKILL only goes out when you ask for `-9`.",
      source: lab05,
      topic: pTopics.signals,
    },
    {
      id: "p-6",
      kind: "single",
      prompt: "You started `./build.sh` and pressed Ctrl+Z. How do you keep it running in the background?",
      short: "How do you resume a stopped job in the background?",
      options: [{ text: "bg", mono: true }, { text: "fg", mono: true }, { text: "nohup", mono: true }, { text: "kill -CONT", mono: true }],
      answer: [0],
      explainRight: "`bg` resumes the stopped job without bringing it back to your terminal.",
      explainWrong: "`fg` brings it back to the front. `bg` resumes it in the background.",
      source: lab06,
      topic: pTopics.jobs,
    },
    {
      id: "p-7",
      kind: "multi",
      prompt: "Which of these can a process catch and handle in its own code?",
      short: "Which signals can a process catch?",
      options: [{ text: "SIGTERM" }, { text: "SIGINT" }, { text: "SIGKILL" }, { text: "SIGSTOP" }],
      answer: [0, 1],
      explainRight: "SIGTERM and SIGINT can be caught. SIGKILL and SIGSTOP never reach the process.",
      explainWrong: "SIGKILL and SIGSTOP are handled by the kernel. Only SIGTERM and SIGINT can be caught.",
      source: lab05,
      topic: pTopics.signals,
    },
    {
      id: "p-8",
      kind: "single",
      prompt: "Which command starts `backup.sh` with lower CPU priority?",
      short: "Which command starts a script with lower priority?",
      options: [{ text: "nice -n 10 ./backup.sh", mono: true }, { text: "nice -n -10 ./backup.sh", mono: true }, { text: "renice ./backup.sh", mono: true }, { text: "top -p ./backup.sh", mono: true }],
      answer: [0],
      explainRight: "A higher nice value means lower priority. 10 is nicer to everyone else.",
      explainWrong: "Negative nice values raise priority and need root. Use a positive number like 10.",
      source: lab06,
      topic: pTopics.jobs,
    },
    {
      id: "p-9",
      kind: "single",
      prompt: "What is the PID of the first process the kernel starts?",
      short: "What is the PID of the first process?",
      options: [{ text: "1", mono: true }, { text: "0", mono: true }, { text: "100", mono: true }, { text: "It changes each boot", mono: false }],
      answer: [0],
      explainRight: "PID 1 is init, usually systemd. It adopts orphaned processes too.",
      explainWrong: "PID 1 is always init (systemd on most systems). PID 0 is the kernel's idle task.",
      source: lab04,
      topic: pTopics.states,
    },
    {
      id: "p-10",
      kind: "single",
      prompt: "How do you find the PID of every running `nginx` process?",
      short: "How do you find every nginx PID?",
      options: [{ text: "pgrep nginx", mono: true }, { text: "jobs nginx", mono: true }, { text: "kill -l nginx", mono: true }, { text: "nice nginx", mono: true }],
      answer: [0],
      explainRight: "`pgrep` matches by name and prints one PID per line.",
      explainWrong: "`jobs` only knows this shell's jobs. `pgrep nginx` searches every process.",
      source: lab04,
      topic: pTopics.ps,
    },
  ],
};

export const quizzes: Record<string, Quiz> = {
  [usersAndGroups.id]: usersAndGroups,
  [processes.id]: processes,
};

export const quizIds = Object.keys(quizzes);

export function getQuiz(id: string): Quiz | undefined {
  return quizzes[id];
}

/** Rewards shown on the passed screen. */
export const quizRewards = { coinsBefore: 1240, streakDays: 7 };

/* --------------------------- Seeds for the designed states --------------------------- */
/** "c" = right, "w" = wrong. Index = question position. */
export const quizSeeds = {
  /** Q02–Q05: on question 4 after right, right, wrong. */
  question: { index: 3, history: ["c", "c", "w"] },
  /** Q06: on question 7, two picked. */
  multi: { index: 6, history: ["c", "c", "w", "c", "c", "c"], picked: [0, 1] },
  /** Q07: 9 / 10, missed question 3. */
  passed: ["c", "c", "w", "c", "c", "c", "c", "c", "c", "c"],
  /** Q08/Q09: 5 / 10, missed every even question. */
  notPassed: ["c", "w", "c", "w", "c", "w", "c", "w", "c", "w"],
} as const;

export const quizStates = [
  { value: "start", label: "Q01 · Start" },
  { value: "question", label: "Q02 · Question" },
  { value: "picked", label: "Q03 · Answer picked" },
  { value: "correct", label: "Q04 · Correct" },
  { value: "wrong", label: "Q05 · Wrong" },
  { value: "multi", label: "Q06 · Pick all that apply" },
  { value: "passed", label: "Q07 · Passed" },
  { value: "not-passed", label: "Q08 · Not passed yet" },
  { value: "review", label: "Q09 · Review answers" },
] as const;

export type QuizState = (typeof quizStates)[number]["value"];
