import { Row } from "@/components/marketing/primitives";
import { Reveal } from "@/components/motion";

/** "Row · Products head" — section title above the four product cells. */
export default function ProductsHead() {
  return (
    <Row innerClassName="flex flex-col items-center gap-[14px] px-[20px] pb-[48px] pt-[72px] text-center md:px-[32px] md:pb-[64px] md:pt-[96px]">
      <Reveal>
        <h2 className="text-[clamp(30px,5vw,44px)] font-medium leading-[1.09] tracking-[-0.03em] text-ink">
          Everything you need to get hands-on
        </h2>
      </Reveal>
      <Reveal delay={0.08}>
        <p className="text-[17px] leading-[22px] text-ink-3">
          Labs, a library to explore, and an AI exam and interview in every module.
        </p>
      </Reveal>
    </Row>
  );
}
