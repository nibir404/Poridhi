import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { DemoStage } from "@/components/marketing-pages/DemoStage";
import { FeedbackBody, InterviewWindow, RecorderSnippet, WhiteboardSnippet } from "@/components/marketing-pages/InterviewDemo";
import { CenteredHero, CtaBand, FeatureColumns, MButton, PRow, dotGridFine } from "@/components/marketing-pages/primitives";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMeta({ title: "AI interview", description: "A system design interview with a whiteboard. Explain each answer out loud or type it, and get feedback after every question.", path: "/ai-interview" });

export default function AiInterviewPage() {
  return (
    <>
      <CenteredHero
        title="Sketch it. Say it."
        lead="A system design interview with a whiteboard. Explain each answer out loud or type it, and get feedback after every question."
      >
        <MButton href="/interview/url-shortener" variant="primary" magnetic>
          Try a sample question
        </MButton>
        <MButton href="#how-it-works">How it works</MButton>
      </CenteredHero>

      <PRow innerClassName={cn("flex justify-center px-3 py-8 sm:px-6 sm:py-16 xl:px-0", dotGridFine)}>
        <DemoStage backdrop="/assets/marketing-pages/interview-backdrop.png" color="#8F93F2" shadow="#14143C80">
          <InterviewWindow />
        </DemoStage>
      </PRow>

      <div id="how-it-works" className="scroll-mt-20">
        <FeatureColumns
          items={[
            { visual: <RecorderSnippet />, title: "Answer out loud", body: "Talk for up to 2 minutes, or type. You can retry any answer." },
            { visual: <WhiteboardSnippet />, title: "Sketch it", body: "Draw boxes and arrows on a shared whiteboard while you explain." },
            {
              visual: (
                <div className="h-[150px] overflow-hidden">
                  <FeedbackBody compact />
                </div>
              ),
              title: "See what you missed",
              body: "Feedback after every question: what you covered, what's missing, how to say it.",
            },
          ]}
        />
      </div>

      <CtaBand />
    </>
  );
}
