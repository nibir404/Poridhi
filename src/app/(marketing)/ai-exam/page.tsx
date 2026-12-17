import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ChecksPanel, ExamWindow, ScoreSnippet, StepHeader } from "@/components/marketing-pages/ExamDemo";
import { DemoStage } from "@/components/marketing-pages/DemoStage";
import { CenteredHero, CtaBand, FeatureColumns, MButton, PRow, dotGridFine } from "@/components/marketing-pages/primitives";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMeta({ title: "AI exam", description: "A real task on a real Linux machine, in steps. Checks read the machine and you get a score for every step.", path: "/ai-exam" });

export default function AiExamPage() {
  return (
    <>
      <CenteredHero
        title="Build it. Check it. Explain it."
        lead="A real task on a real Linux machine, in steps. Checks read the machine, AI Chat helps you think, and you get a score for every step."
      >
        <MButton href="/exam/users-and-groups" variant="primary" magnetic>
          Try a sample exam
        </MButton>
        <MButton href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress">View the roadmap</MButton>
      </CenteredHero>

      <PRow innerClassName={cn("flex justify-center px-3 py-8 sm:px-6 sm:py-16 xl:px-0", dotGridFine)}>
        <DemoStage backdrop="/assets/marketing-pages/exam-backdrop.png" color="#E8955A" shadow="#140A058C">
          <ExamWindow />
        </DemoStage>
      </PRow>

      <FeatureColumns
        items={[
          {
            visual: (
              <div className="flex h-[150px] items-center">
                <div className="w-full">
                  <StepHeader />
                </div>
              </div>
            ),
            index: "01",
            title: "Work in steps",
            body: "One real machine, a few connected steps. Each step shows what's done and what's next.",
          },
          {
            visual: (
              <div className="h-[150px] overflow-hidden [&>div]:py-5">
                <ChecksPanel />
              </div>
            ),
            index: "02",
            title: "Checks read the machine",
            body: "Run checks any time. They test the real server, not just your file.",
          },
          { visual: <div className="h-[150px] overflow-hidden"><ScoreSnippet /></div>, index: "03", title: "A score for every step", body: "See exactly where you lost points, and what to fix next time." },
        ]}
      />

      <CtaBand />
    </>
  );
}
