import { Row } from "@/components/marketing/primitives";
import { Reveal } from "@/components/motion";

/** Paper: "Row · Tracks head" (aKVB). */
export default function TracksHead() {
  return (
    <Row innerClassName="flex flex-col gap-[20px] px-[20px] pt-[64px] pb-[40px] md:px-[32px] lg:flex-row lg:items-end lg:justify-between lg:gap-[48px] lg:pt-[96px] lg:pb-[48px] xl:px-[56px]">
      <Reveal className="flex flex-col gap-[14px]">
        <div className="flex items-center gap-2">
          <div className="size-[6px] shrink-0 bg-accent" />
          <div className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">LAB GROUPS</div>
        </div>
        <h2 className="text-[clamp(32px,4.2vw+12px,44px)] leading-[1.09] font-medium tracking-[-0.03em] text-ink">
          Groups, milestones, modules.
        </h2>
      </Reveal>
      <Reveal delay={0.08} className="max-w-[520px] text-[16px] leading-[24px] text-ink-3 lg:w-[380px] lg:shrink-0">
        Every lab group is split into milestones. Each milestone has modules with labs, an AI exam and an AI interview, so you always know the next step.
      </Reveal>
    </Row>
  );
}
