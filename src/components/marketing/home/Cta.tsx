import Link from "next/link";
import { Row } from "@/components/marketing/primitives";
import { Magnetic, Reveal } from "@/components/motion";

export default function Cta() {
  return (
    <Row innerClassName="flex flex-col items-center gap-[24px] px-[20px] py-[88px] text-center md:px-[32px] md:py-[120px] [background:radial-gradient(at_50%_130%,rgba(176,179,252,0.3)_0%,rgba(176,179,252,0)_60%)_0%_0%/auto,radial-gradient(circle,rgba(238,238,229,0.08)_1px,transparent_1.5px)_0%_0%/24px_24px]">
      <Reveal>
        <h2 className="text-[clamp(34px,7vw,52px)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
          Your first lab is one click away
        </h2>
      </Reveal>
      <Reveal delay={0.08}>
        <p className="text-[17px] leading-[22px] text-ink-3">Read it free now. Launch the VM when you&apos;re ready.</p>
      </Reveal>
      <Reveal delay={0.16} className="flex flex-wrap justify-center gap-[12px]">
        <Magnetic>
          <Link
            href="/start"
            className="flex h-[40px] items-center rounded-[6px] bg-accent px-[18px] text-[15px] font-medium leading-[18px] text-on-accent transition-[filter,transform] hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Start a free lab
          </Link>
        </Magnetic>
        <Link
          href="/pricing"
          className="flex h-[40px] items-center rounded-[6px] border border-line-strong bg-raised px-[18px] text-[15px] leading-[18px] text-ink transition-[border-color,background-color,transform] hover:-translate-y-px hover:border-[#4A4D42] hover:bg-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          See pricing
        </Link>
      </Reveal>
    </Row>
  );
}
