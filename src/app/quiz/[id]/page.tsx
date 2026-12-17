import type { Metadata } from "next";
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
  return { title: quiz ? `${quiz.title} quiz` : "Quiz" };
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
