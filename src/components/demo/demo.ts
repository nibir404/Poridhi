"use client";

import { useEffect, useState } from "react";

/**
 * Demo access: a local, front-end-only "signed in" flag so reviewers can walk
 * the whole product with dummy data. No real auth, nothing leaves the browser.
 */
const KEY = "poridhi-demo";
const VISITED = "poridhi-demo-visited";
const EVENT = "poridhi-demo-change";

export const demoAccount = { email: "demo@poridhi.io", name: "Imtiaz Ahmed" };

export function enterDemo() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function exitDemo() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(VISITED);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function useDemo() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(read());
    const sync = () => setOn(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return on;
}

export function getVisited(): string[] {
  try {
    return JSON.parse(localStorage.getItem(VISITED) || "[]");
  } catch {
    return [];
  }
}

export function markVisited(id: string) {
  try {
    const v = new Set(getVisited());
    v.add(id);
    localStorage.setItem(VISITED, JSON.stringify([...v]));
  } catch {}
}

/** The guided route through the product, in the order a learner meets it. */
export const tour: { id: string; title: string; hint: string; href: string; match: (p: string) => boolean }[] = [
  { id: "home", title: "Your home", hint: "Continue where you left off", href: "/app", match: (p) => p === "/app" },
  { id: "groups", title: "Lab groups", hint: "Pick a learning path", href: "/app/lab-groups", match: (p) => p === "/app/lab-groups" },
  { id: "modules", title: "Modules", hint: "Milestones and modules", href: "/app/lab-groups/kubernetes-aws-devops", match: (p) => /^\/app\/lab-groups\/[^/]+$/.test(p) },
  { id: "canvas", title: "Module roadmap", hint: "Labs, quiz, exam, interview", href: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress", match: (p) => /^\/app\/lab-groups\/[^/]+\/[^/]+$/.test(p) },
  { id: "lab", title: "Run a lab", hint: "Real terminal, guide, checks", href: "/lab/introduction-to-jq?state=ready", match: (p) => p.startsWith("/lab/") },
  { id: "quiz", title: "Take the quiz", hint: "10 quick questions", href: "/quiz/processes?state=start", match: (p) => p.startsWith("/quiz/") },
  { id: "exam", title: "AI exam", hint: "Build, check, reflect", href: "/exam/users-and-groups", match: (p) => p.startsWith("/exam/") },
  { id: "interview", title: "AI interview", hint: "Talk it through on a whiteboard", href: "/interview/url-shortener", match: (p) => p.startsWith("/interview/") },
  { id: "streak", title: "Streak", hint: "Keep it alive daily", href: "/app/streak", match: (p) => p === "/app/streak" },
  { id: "leaderboard", title: "Leaderboard", hint: "This week's ranking", href: "/app/leaderboard", match: (p) => p === "/app/leaderboard" },
  { id: "profile", title: "Profile", hint: "History and achievements", href: "/app/profile", match: (p) => p.startsWith("/app/profile") || p.startsWith("/app/settings") },
  { id: "help", title: "Help", hint: "Tickets and TA sessions", href: "/app/help", match: (p) => p.startsWith("/app/help") },
];
