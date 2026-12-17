import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuizScreen } from "@/components/quiz/QuizPlayer";
import { getQuiz, quizIds } from "@/data/quiz";

export function generateStaticParams() {
  return quizIds.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const quiz = getQuiz(id);
  return pageMeta({ title: quiz ? `${quiz.title} quiz` : "Quiz", description: quiz ? `A multiple-choice quiz on ${quiz.title}.` : "A multiple-choice quiz.", path: `/quiz/${id}`, noindex: true });
}

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getQuiz(id)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-window" />}>
      <QuizScreen id={id} />
    </Suspense>
  );
}
