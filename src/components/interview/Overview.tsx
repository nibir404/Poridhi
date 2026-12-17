"use client";

import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { interview } from "@/data/interview";
import { Btn, I, MonoTag, TextLink, useStateHref } from "./parts";

/** I01 · Overview · Ready and I02 · Overview · Locked. */
export function Overview({ locked }: { locked?: boolean }) {
  const href = useStateHref();
  return (
    <div className="mx-auto flex w-full max-w-[1184px] flex-col gap-8 lg:flex-row lg:gap-10">
      {/* Left column */}
      <div className="flex min-w-0 grow basis-0 flex-col gap-[22px]">
        <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="group flex w-fit items-center gap-2 text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
          <I.Back className="transition-transform group-hover:-translate-x-0.5" />
          <span>
            {interview.course} / After the final exam
          </span>
        </Link>

        <Reveal className="flex flex-col gap-[10px]">
          <div className="flex items-center gap-2">
            <MonoTag>{interview.tag}</MonoTag>
          </div>
          <h1 className="text-[26px] leading-[32px] font-medium tracking-[-0.02em] text-ink sm:text-[32px] sm:leading-[40px]">{interview.title}</h1>
          <p className="max-w-[640px] text-[15px] leading-[23px] text-ink-2">{interview.intro}</p>
        </Reveal>

        <Reveal delay={0.05} className="grid max-w-[700px] grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-line bg-line sm:grid-cols-4">
          {interview.facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-1 bg-card px-4 py-[14px] transition-colors hover:bg-raised">
              <span className="text-[12px] leading-4 text-ink-3">{f.label}</span>
              <span className="text-[16px] leading-5 text-ink">{f.value}</span>
            </div>
          ))}
        </Reveal>

        <div className="flex max-w-[700px] flex-col gap-3">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">How it works</h2>
          <Stagger className="grid grid-cols-1 gap-3 xs:grid-cols-2 md:grid-cols-4">
            {interview.steps.map((s) => (
              <StaggerItem key={s.n}>
                <div className="flex h-full flex-col gap-2 rounded-[2px] border border-line bg-card p-[14px] transition-[border-color,transform] duration-200 hover:-translate-y-px hover:border-line-strong">
                  <span className="font-mono text-[11px] leading-[14px] text-accent">
                    {s.n} · {s.k}
                  </span>
                  <span className="text-[13px] leading-[19px] text-ink-2">{s.text}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal className="flex max-w-[700px] flex-col gap-[10px]">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">5 stages, 15 questions</h2>
          <div className="flex flex-col rounded-[2px] border border-line bg-card">
            {interview.stageGroups.map((g, i) => (
              <div key={g.name} className={`flex items-center gap-3 px-[14px] py-[11px] transition-colors hover:bg-raised ${i < interview.stageGroups.length - 1 ? "border-b border-line" : ""}`}>
                <span className="grow basis-0 text-[13px] leading-4 text-ink">{g.name}</span>
                <span className="font-mono text-[12px] leading-4 whitespace-pre text-ink-2">{g.q} Q</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Right column */}
      <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[360px]">
        <Reveal delay={0.1} className="flex flex-col gap-4 rounded-[2px] border border-line bg-card p-5 lg:sticky lg:top-20">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">{locked ? "Opens after the final exam" : "Ready when you are"}</h2>
          <ul className="flex flex-col gap-[10px]">
            <li className="flex gap-[10px]">
              {locked ? <I.Lock /> : <I.Check />}
              <span className={`text-[13px] leading-4 ${locked ? "text-warning" : "text-ink-2"}`}>{locked ? "Final exam not passed yet" : "Final exam passed · 86"}</span>
            </li>
            <li className="flex gap-[10px]">
              <I.Clock />
              <span className="text-[13px] leading-4 text-ink-2">Find a quiet place for 45 minutes</span>
            </li>
            <li className="flex gap-[10px]">
              <I.Retry />
              <span className="text-[13px] leading-4 text-ink-2">Retry any question · best attempt counts</span>
            </li>
            <li className="flex gap-[10px]">
              <I.Puku />
              <span className="text-[13px] leading-4 text-ink-2">No Puku here, this one is about you</span>
            </li>
          </ul>
          {locked ? (
            <Btn kind="outline" href="/exam/users-and-groups" className="w-full text-[14px] font-medium">
              Go to the final exam
            </Btn>
          ) : (
            <Btn kind="primary" href={href("mic-check")} className="w-full text-[14px]">
              Check mic and start
            </Btn>
          )}
          <p className="text-center text-[12px] leading-[18px] text-ink-3">
            {locked ? "It's the last step of the module, so it opens once the exam is passed." : "Can't talk right now? You can type every answer."}
          </p>
        </Reveal>

        <Reveal delay={0.15} className="flex flex-col gap-[10px] rounded-[2px] border border-line bg-card px-5 py-4">
          <h3 className="text-[13px] leading-4 font-medium text-ink">Want to try one first?</h3>
          <p className="text-[12px] leading-[18px] text-ink-3">A 3-minute sample question with feedback. Not scored.</p>
          <TextLink href={href("how-to-answer")} className="w-fit text-[13px] leading-4">
            Try a sample question
          </TextLink>
        </Reveal>
      </div>
    </div>
  );
}
