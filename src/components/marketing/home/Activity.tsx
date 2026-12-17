import { Row } from "@/components/marketing/primitives";
import { CountUp, Stagger, StaggerItem } from "@/components/motion";
import { activityItems, type ActivityIcon } from "@/data/marketing-home-a";

const icons: Record<ActivityIcon, React.ReactNode> = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" stroke="var(--c-success)" strokeWidth="2.2" />,
  terminal: (
    <g stroke="var(--c-accent)" strokeWidth="2">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3M13 15h4" />
    </g>
  ),
  award: (
    <g stroke="var(--c-warning)" strokeWidth="2">
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13.5L8 21l4-2 4 2-1-7.5" />
    </g>
  ),
  mic: (
    <g stroke="#2496ED" strokeWidth="2">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </g>
  ),
};

function Event({ icon, title, meta }: { icon: ActivityIcon; title: string; meta: string }) {
  return (
    <div className="flex flex-col gap-[4px]">
      <div className="flex items-center gap-[8px]">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeLinecap="round" aria-hidden className="shrink-0">
          {icons[icon]}
        </svg>
        <span className="whitespace-nowrap text-[13px] leading-[16px] text-ink">{title}</span>
      </div>
      <span className="whitespace-nowrap text-[12px] leading-[16px] text-ink-3">{meta}</span>
    </div>
  );
}

const cell =
  "flex min-w-[210px] shrink-0 grow basis-0 flex-col justify-center px-[20px] lg:min-w-0 transition-colors duration-300 hover:bg-card";

/** "Row · Activity" — live-feel activity strip with the 700+ labs stat in the middle. */
export default function Activity() {
  const [a, b, c, d] = activityItems;
  return (
    <Row>
      <Stagger
        aria-label="Recent activity"
        gap={0.07}
        className="no-scrollbar flex h-[84px] overflow-x-auto overscroll-x-contain"
      >
        <StaggerItem className={`${cell} border-r border-line-strong`}>
          <Event {...a} />
        </StaggerItem>
        <StaggerItem className={`${cell} border-r border-line-strong`}>
          <Event {...b} />
        </StaggerItem>
        <StaggerItem className="flex min-w-[240px] shrink-0 grow-[1.2] basis-0 flex-col items-center justify-center gap-[2px] border-r border-line-strong bg-raised px-[20px] lg:min-w-0">
          <CountUp value={700} suffix="+" className="font-mono text-[26px] font-medium leading-[24px] text-accent" />
          <span className="whitespace-nowrap font-mono text-[12px] leading-[16px] text-ink-3">hands-on labs on real machines</span>
        </StaggerItem>
        <StaggerItem className={`${cell} border-r border-line-strong`}>
          <Event {...c} />
        </StaggerItem>
        <StaggerItem className={cell}>
          <Event {...d} />
        </StaggerItem>
      </Stagger>
    </Row>
  );
}
