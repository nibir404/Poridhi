import type { CourseKey } from "@/components/profile/logos";

export type TicketStatus = "open" | "progress" | "solved";
export type Ticket = {
  id: string;
  title: string;
  status: TicketStatus;
  course: CourseKey;
  context: string;
  updated: string;
  isNew?: boolean;
};

export const tickets: Ticket[] = [
  { id: "1039", title: "Lab 04 machine won't start", status: "progress", course: "linux", context: "Lab 04", updated: "updated 18m ago" },
  { id: "1036", title: "AI exam timer kept running after submit", status: "open", course: "docker", context: "Docker · AI exam", updated: "updated 1d ago" },
  { id: "1021", title: "Invoice shows wrong name", status: "solved", course: "billing", context: "Billing", updated: "updated Dec 10" },
];

export const createdTicket: Ticket = {
  id: "1042",
  title: "Lab 04 terminal keeps disconnecting",
  status: "open",
  course: "linux",
  context: "Lab 04",
  updated: "just now",
  isNew: true,
};

export type TicketTopic = "lab" | "exam" | "interview" | "billing" | "other";
export const ticketTopics: { value: TicketTopic; label: string }[] = [
  { value: "lab", label: "Lab machine" },
  { value: "exam", label: "AI exam" },
  { value: "interview", label: "AI interview" },
  { value: "billing", label: "Billing" },
  { value: "other", label: "Other" },
];

export const labOptions: { value: string; label: string; course: CourseKey; short: string }[] = [
  { value: "lab04", label: "Lab 04 · Users and groups", course: "linux", short: "Lab 04" },
  { value: "lab03", label: "Lab 03 · File permissions", course: "linux", short: "Lab 03" },
  { value: "dk01", label: "Docker · Build your first image", course: "docker", short: "Docker lab" },
];

export type ThreadItem =
  | { kind: "message"; author: "you" | "ta"; name: string; initials: string; when: string; body: string }
  | { kind: "event"; body: string };

export const ticketThread: ThreadItem[] = [
  { kind: "message", author: "you", name: "You", initials: "IA", when: "2h ago", body: "Stuck on \"Provisioning\" for 20 minutes after Start lab." },
  { kind: "message", author: "ta", name: "Nusrat · TA", initials: "NR", when: "32m ago", body: "The image pull got stuck. Restarting your machine now. Your files are safe." },
  { kind: "event", body: "Machine restarted by support · 18m ago" },
];

export const solvedMessage: ThreadItem = {
  kind: "message",
  author: "ta",
  name: "Nusrat · TA",
  initials: "NR",
  when: "6m ago",
  body: "Lab 04 is running again and your session time was restored.",
};

/* ------------------------------ TA sessions ------------------------------ */

export const sessionTopics: { value: CourseKey; label: string }[] = [
  { value: "linux", label: "Linux" },
  { value: "docker", label: "Docker" },
  { value: "k8s", label: "Kubernetes" },
  { value: "aws", label: "AWS" },
  { value: "sysdesign", label: "System design" },
];

export type Slot = { time: string; ta?: string; taName?: string; taken?: boolean };
export type Day = { key: string; dow: string; date: number; label: string; open: number; full?: boolean; today?: boolean; slots: Slot[] };

const ev = (pattern: (string | null)[]): Slot[] => {
  const times = ["6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM"];
  const names: Record<string, string> = { NJ: "Nusrat Jahan", FC: "Farhan Chowdhury", RH: "Rakib Hasan", TR: "Tasnim Rahman", AH: "Arif Hossain" };
  return times.map((time, i) => (pattern[i] ? { time, ta: pattern[i]!, taName: names[pattern[i]!] } : { time, taken: true }));
};

export const weeks: { range: string; days: Day[] }[] = [
  {
    range: "Dec 17 – 23",
    days: [
      { key: "17", dow: "TODAY", date: 17, label: "Thu 17 Dec", open: 2, today: true, slots: ev([null, null, null, null, null, "FC", null, "TR"]) },
      { key: "18", dow: "FRI", date: 18, label: "Fri 18 Dec", open: 4, slots: ev(["NJ", null, "RH", null, "AH", null, "NJ", null]) },
      { key: "19", dow: "SAT", date: 19, label: "Sat 19 Dec", open: 5, slots: ev([null, "FC", "NJ", null, null, "NJ", "RH", "NJ"]) },
      { key: "20", dow: "SUN", date: 20, label: "Sun 20 Dec", open: 3, slots: ev([null, "TR", null, "AH", null, null, "FC", null]) },
      { key: "21", dow: "MON", date: 21, label: "Mon 21 Dec", open: 6, slots: ev(["NJ", "RH", null, "TR", "FC", "AH", null, null]) },
      { key: "22", dow: "TUE", date: 22, label: "Tue 22 Dec", open: 4, slots: ev([null, "NJ", null, "RH", null, "TR", "AH", null]) },
      { key: "23", dow: "WED", date: 23, label: "Wed 23 Dec", open: 0, full: true, slots: ev([null, null, null, null, null, null, null, null]) },
    ],
  },
  {
    range: "Dec 24 – 30",
    days: [
      { key: "24", dow: "THU", date: 24, label: "Thu 24 Dec", open: 3, slots: ev(["RH", null, "NJ", null, null, "TR", null, null]) },
      { key: "25", dow: "FRI", date: 25, label: "Fri 25 Dec", open: 2, slots: ev([null, null, "FC", null, null, null, "NJ", null]) },
      { key: "26", dow: "SAT", date: 26, label: "Sat 26 Dec", open: 6, slots: ev(["NJ", "AH", null, "RH", "TR", null, "FC", null]) },
      { key: "27", dow: "SUN", date: 27, label: "Sun 27 Dec", open: 4, slots: ev([null, "NJ", "RH", null, null, "AH", "TR", null]) },
      { key: "28", dow: "MON", date: 28, label: "Mon 28 Dec", open: 5, slots: ev(["FC", null, "NJ", "TR", null, "RH", null, null]) },
      { key: "29", dow: "TUE", date: 29, label: "Tue 29 Dec", open: 3, slots: ev([null, "AH", null, null, "NJ", null, "RH", null]) },
      { key: "30", dow: "WED", date: 30, label: "Wed 30 Dec", open: 2, slots: ev([null, null, "TR", null, null, null, null, "FC"]) },
    ],
  },
];

export type Session = { id: string; dow: string; date: string; title: string; ta: string; time: string; rating?: number; startsInSec?: number };

export const upcomingSessions: Session[] = [
  { id: "s1", dow: "SAT", date: "19", title: "Lab 04 · Users and groups", ta: "Nusrat Jahan", time: "8:30 – 9:00 PM", startsInSec: 20 },
  { id: "s2", dow: "TUE", date: "22", title: "Pods keep restarting", ta: "Tasnim Rahman", time: "7:00 – 7:30 PM" },
];

export const pastSessions: Session[] = [
  { id: "p1", dow: "SAT", date: "12", title: "IAM policy for S3 access", ta: "Arif Hossain", time: "9:00 – 9:30 PM" },
  { id: "p2", dow: "TUE", date: "08", title: "Multi-stage Docker builds", ta: "Rakib Hasan", time: "10:00 – 10:30 PM", rating: 4 },
];
