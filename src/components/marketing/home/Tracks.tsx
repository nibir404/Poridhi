"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Row } from "@/components/marketing/primitives";
import { CountUp, Spotlight, Stagger, StaggerItem } from "@/components/motion";
import { tracks, type TrackIcon } from "@/data/marketing-home-b";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

function BrandIcon({ icon, color }: { icon: TrackIcon; color: string }) {
  const common = { width: 44, height: 44, viewBox: "0 0 24 24", "aria-hidden": true, className: "shrink-0" } as const;
  switch (icon) {
    case "aws":
      return (
        <svg {...common}>
          <path
            d="M21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994zM3 12V5h2.2l1.6 4.6L8.4 5h2.2v7H9V7.6L7.6 12H6L4.6 7.6V12z"
            fill={color}
          />
        </svg>
      );
    case "docker":
      return (
        <svg {...common}>
          <path
            d="M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288Z"
            fill={color}
          />
        </svg>
      );
    case "kubernetes":
      return (
        <svg {...common}>
          <path
            d="M10.204 14.35l.007.01-.999 2.413a5.171 5.171 0 0 1-2.075-2.597l2.578-.437.004.005a.44.44 0 0 1 .484.606zm-.833-2.129a.44.44 0 0 0 .173-.756l.002-.011L7.585 9.7a5.143 5.143 0 0 0-.73 3.255l2.514-.725.002-.009zm1.145-1.98a.44.44 0 0 0 .699-.337l.01-.005.15-2.62a5.144 5.144 0 0 0-3.01 1.442l2.147 1.523.004-.002zm.76 2.75l.723.349.722-.347.18-.78-.5-.623h-.804l-.5.623.179.779zm1.5-3.095a.44.44 0 0 0 .7.336l.008.003 2.134-1.513a5.188 5.188 0 0 0-2.992-1.442l.148 2.615.002.001zm10.876 5.97l-5.773 7.181a1.6 1.6 0 0 1-1.248.594l-9.261.003a1.6 1.6 0 0 1-1.247-.596l-5.776-7.18a1.583 1.583 0 0 1-.307-1.34L2.1 5.573c.108-.47.425-.864.863-1.073L11.305.513a1.606 1.606 0 0 1 1.385 0l8.345 3.985c.438.209.755.604.863 1.073l2.062 8.955c.108.47-.005.963-.308 1.34zm-3.289-2.057c-.042-.01-.103-.026-.145-.034-.174-.033-.315-.025-.479-.038-.35-.037-.638-.067-.895-.148-.105-.04-.18-.165-.216-.216l-.201-.059a6.45 6.45 0 0 0-.105-2.332 6.465 6.465 0 0 0-.936-2.163c.052-.047.15-.133.177-.159.008-.09.001-.183.094-.282.197-.185.444-.338.743-.522.142-.084.273-.137.415-.242.032-.024.076-.062.11-.089.24-.191.295-.52.123-.736-.172-.216-.506-.236-.745-.045-.034.027-.08.062-.111.088-.134.116-.217.23-.33.35-.246.25-.45.458-.673.609-.097.056-.239.037-.303.033l-.19.135a6.545 6.545 0 0 0-4.146-2.003l-.012-.223c-.065-.062-.143-.115-.163-.25-.022-.268.015-.557.057-.905.023-.163.061-.298.068-.475.001-.04-.001-.099-.001-.142 0-.306-.224-.555-.5-.555-.275 0-.499.249-.499.555l.001.014c0 .041-.002.092 0 .128.006.177.044.312.067.475.042.348.078.637.056.906a.545.545 0 0 1-.162.258l-.012.211a6.424 6.424 0 0 0-4.166 2.003 8.373 8.373 0 0 1-.18-.128c-.09.012-.18.04-.297-.029-.223-.15-.427-.358-.673-.608-.113-.12-.195-.234-.329-.349-.03-.026-.077-.062-.111-.088a.594.594 0 0 0-.348-.132.481.481 0 0 0-.398.176c-.172.216-.117.546.123.737l.007.005.104.083c.142.105.272.159.414.242.299.185.546.338.743.522.076.082.09.226.1.288l.16.143a6.462 6.462 0 0 0-1.02 4.506l-.208.06c-.055.072-.133.184-.215.217-.257.081-.546.11-.895.147-.164.014-.305.006-.48.039-.037.007-.09.02-.133.03l-.004.002-.007.002c-.295.071-.484.342-.423.608.061.267.349.429.645.365l.007-.001.01-.003.129-.029c.17-.046.294-.113.448-.172.33-.118.604-.217.87-.256.112-.009.23.069.288.101l.217-.037a6.5 6.5 0 0 0 2.88 3.596l-.09.218c.033.084.069.199.044.282-.097.252-.263.517-.452.813-.091.136-.185.242-.268.399-.02.037-.045.095-.064.134-.128.275-.034.591.213.71.248.12.556-.007.69-.282v-.002c.02-.039.046-.09.062-.127.07-.162.094-.301.144-.458.132-.332.205-.68.387-.897.05-.06.13-.082.215-.105l.113-.205a6.453 6.453 0 0 0 4.609.012l.106.192c.086.028.18.042.256.155.136.232.229.507.342.84.05.156.074.295.145.457.016.037.043.09.062.129.133.276.442.402.69.282.247-.118.341-.435.213-.71-.02-.039-.045-.096-.065-.134-.083-.156-.177-.261-.268-.398-.19-.296-.346-.541-.443-.793-.04-.13.007-.21.038-.294-.018-.022-.059-.144-.083-.202a6.499 6.499 0 0 0 2.88-3.622c.064.01.176.03.213.038.075-.05.144-.114.28-.104.266.039.54.138.87.256.154.06.277.128.448.173.036.01.088.019.13.028l.009.003.007.001c.297.064.584-.098.645-.365.06-.266-.128-.537-.423-.608zM16.4 9.701l-1.95 1.746v.005a.44.44 0 0 0 .173.757l.003.01 2.526.728a5.199 5.199 0 0 0-.108-1.674A5.208 5.208 0 0 0 16.4 9.7zm-4.013 5.325a.437.437 0 0 0-.404-.232.44.44 0 0 0-.372.233h-.002l-1.268 2.292a5.164 5.164 0 0 0 3.326.003l-1.27-2.296h-.01zm1.888-1.293a.44.44 0 0 0-.27.036.44.44 0 0 0-.214.572l-.003.004 1.01 2.438a5.15 5.15 0 0 0 2.081-2.615l-2.6-.44-.004.005z"
            fill={color}
          />
        </svg>
      );
    case "terraform":
      return (
        <svg {...common}>
          <path d="M1.44 0v7.575l6.561 3.79V3.787zm21.12 4.227l-6.561 3.791v7.574l6.56-3.787zM8.72 4.23v7.575l6.561 3.787V8.018zm0 8.405v7.575L15.28 24v-7.578z" fill={color} />
        </svg>
      );
    case "cicd":
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round">
          <circle cx="5" cy="5" r="3.5" />
          <circle cx="11.5" cy="12.5" r="2.5" />
          <circle cx="20.5" cy="12.5" r="2.5" />
          <circle cx="11.5" cy="20.5" r="2.5" />
          <path d="M5 8.5v8a3 3 0 0 0 3 3h1M5 12.5h4M14 12.5h4" />
        </svg>
      );
  }
}

/** Paper: "Row · Tracks" (aKVJ). Five lab-group cards; snap-scrolls below lg. */
export default function Tracks() {
  return (
    <Row innerClassName="overflow-hidden">
      <Stagger
        gap={0.07}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain lg:snap-none lg:overflow-visible"
      >
        {tracks.map((t, i) => (
          <StaggerItem
            key={t.name}
            className={cn(
              "w-[min(78vw,280px)] shrink-0 snap-start border-r border-line-strong sm:w-[260px] lg:w-auto lg:shrink lg:grow lg:basis-0",
              i === tracks.length - 1 && "lg:border-r-0",
            )}
          >
            <Spotlight className="h-full">
              <Link
                href={t.href}
                className="group flex h-full flex-col gap-[18px] px-[20px] py-[32px] outline-none focus-visible:bg-raised/40 lg:px-[16px] xl:px-[24px]"
              >
                <div
                  className="flex h-[112px] w-full shrink-0 items-center justify-center rounded-[10px] border border-line-strong bg-page bg-origin-border transition-[border-color,transform] duration-300 ease-out group-hover:-translate-y-px group-hover:border-[var(--c-ink-4)]"
                  style={{ backgroundImage: `radial-gradient(ellipse 80% 90% at 50% 100%, ${t.glow} 0%, ${t.color}00 100%)` }}
                >
                  <span className="transition-transform duration-300 ease-out group-hover:scale-[1.06]">
                    <BrandIcon icon={t.icon} color={t.color} />
                  </span>
                </div>
                <div className="flex flex-col gap-[6px]">
                  <div className="text-[18px] leading-[22px] font-medium text-ink">{t.name}</div>
                  <div className="text-[13px] leading-4 text-ink-3">{t.topics}</div>
                </div>
                <div className="flex gap-1" aria-hidden>
                  {[1, 0.45, 0.2].map((o, s) => (
                    <div key={s} className="h-1 grow basis-0" style={{ opacity: o }}>
                      <motion.div
                        className="h-full origin-left rounded-[2px]"
                        style={{ backgroundColor: t.color }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.06 + s * 0.12 }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[12px] leading-4 text-ink-3">
                  <span>{t.modules} modules</span>
                  <span className="font-mono">
                    <CountUp value={t.labs} suffix=" labs" />
                  </span>
                </div>
              </Link>
            </Spotlight>
          </StaggerItem>
        ))}
      </Stagger>
    </Row>
  );
}
