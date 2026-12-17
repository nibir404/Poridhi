import { cn } from "@/lib/cn";

/**
 * Marketing layout primitives, mirroring the Paper M01 structure:
 * every "Row" is a full-width band with a bottom hairline, holding a centred
 * 1200px content column with left/right hairlines (var(--c-line-strong)).
 * Below 1200px the column goes full width and the side lines drop.
 */
export function Row({
  children,
  className,
  innerClassName,
  border = true,
  as: Tag = "section",
  id,
  innerStyle,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  border?: boolean;
  as?: "section" | "div" | "header" | "footer";
  id?: string;
  innerStyle?: React.CSSProperties;
}) {
  return (
    <Tag id={id} className={cn("flex justify-center", border && "border-b border-line-strong", className)}>
      <div
        style={innerStyle}
        className={cn(
          "relative w-full max-w-[1200px] min-w-0 xl:border-x xl:border-line-strong",
          innerClassName,
        )}
      >
        {children}
      </div>
    </Tag>
  );
}

/** 3px four-colour accent rule (accent · success · warning · docker blue). */
export function AccentLine({ colors = ["bg-accent", "bg-success", "bg-warning", "bg-[#2496ED]"] }: { colors?: string[] }) {
  return (
    <div aria-hidden className="flex h-[3px] shrink-0 justify-center">
      <div className="flex w-full max-w-[1200px]">
        {colors.map((c, i) => (
          <div key={i} className={cn("grow basis-0 origin-left", c)} />
        ))}
      </div>
    </div>
  );
}

/** Two tiny square dots used in section corners. */
export function CornerDots({ side, colors }: { side: "left" | "right"; colors: [string, string] }) {
  return (
    <div aria-hidden className={cn("absolute top-4 flex gap-[2px]", side === "left" ? "left-4" : "right-4")}>
      <div className={cn("size-[6px] shrink-0", colors[0])} />
      <div className={cn("size-[6px] shrink-0", colors[1])} />
    </div>
  );
}

/** Dot grid background used by the hero (24px, 1px dots). */
export const dotGridBg =
  "[background:radial-gradient(circle,rgba(238,238,229,0.1)_1px,transparent_1.5px)_0%_0%/24px_24px]";
/** 16px line grid on var(--c-card) used by the live lab band. */
export const lineGridBg =
  "[background:linear-gradient(rgba(238,238,229,0.04)_1px,transparent_1px)_0%_0%/16px_16px,linear-gradient(90deg,rgba(238,238,229,0.04)_1px,transparent_1px)_0%_0%/16px_16px_rgb(18,19,17)]";
