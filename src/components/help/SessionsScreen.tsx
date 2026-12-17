"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { CalendarPlus, ChevronDown, ChevronLeft, ChevronRight, Clock, Ellipsis, Star, Video, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { CourseMark, type CourseKey } from "@/components/profile/logos";
import { Modal } from "@/components/profile/primitives";
import { useToast } from "@/components/feedback/Toaster";
import { labOptions, pastSessions, sessionTopics, upcomingSessions, weeks, type Session, type Slot } from "@/data/help";
import { cn } from "@/lib/cn";
import { HelpHeader } from "./HelpHeader";

type ScreenState = "pick" | "confirm" | "booked" | "upcoming";

export function SessionsScreen() {
  const state = useScreenState<ScreenState>("pick");
  return <Sessions key={state} state={state} />;
}

function Sessions({ state }: { state: ScreenState }) {
  const [view, setView] = useState<"pick" | "booked" | "upcoming">(state === "booked" ? "booked" : state === "upcoming" ? "upcoming" : "pick");
  const [confirmOpen, setConfirmOpen] = useState(state === "confirm");
  const [topic, setTopic] = useState<CourseKey>("linux");
  const [lab, setLab] = useState(labOptions[0].value);
  const [week, setWeek] = useState(0);
  const [dayKey, setDayKey] = useState("19");
  const [slotTime, setSlotTime] = useState<string | null>("8:30 PM");
  const [notes, setNotes] = useState("");
  const [shareSession, setShareSession] = useState(true);
  const [booking, setBooking] = useState(false);
  const [upcoming, setUpcoming] = useState<Session[]>(upcomingSessions);
  const toast = useToast();

  const days = weeks[week].days;
  const day = days.find((d) => d.key === dayKey) ?? days[0];
  const slot = day.slots.find((s) => s.time === slotTime && !s.taken) ?? null;
  const labInfo = labOptions.find((l) => l.value === lab)!;
  const booked = view !== "pick";

  const when = slot ? `${day.label.split(" ").slice(0, 3).join(" ")} · ${slot.time}` : "Sat 19 Dec · 8:30 PM";
  const taName = slot?.taName ?? "Nusrat Jahan";

  /** Builds and downloads an .ics file so "Add to calendar" really adds it. */
  const addToCalendar = () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Poridhi//TA session//EN",
      "BEGIN:VEVENT",
      `UID:ta-${Date.now()}@poridhi.io`,
      "DTSTART:20261219T143000Z",
      "DTEND:20261219T150000Z",
      `SUMMARY:Poridhi TA session with ${taName}`,
      `DESCRIPTION:${labInfo.label} · Join from Help → TA sessions 5 min before start.`,
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:TA session in 15 minutes",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "poridhi-ta-session.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast.success("Added to your calendar", { description: `${when} · reminder 15 min before` });
  };

  const confirm = async () => {
    setBooking(true);
    const id = toast.loading("Booking your session…", { description: `${taName} · ${when}` });
    await new Promise((r) => setTimeout(r, 900));
    setBooking(false);
    setConfirmOpen(false);
    setView("booked");
    toast.update(id, {
      tone: "success",
      title: `You're booked with ${taName.split(" ")[0]}`,
      description: `${when} · 30 min · ${labInfo.label}`,
      action: { label: "Add to calendar", onClick: addToCalendar },
      duration: 6000,
    });
    if (slot) {
      setUpcoming((u) => (u.some((x) => x.id === "new") ? u : [{ id: "new", dow: day.dow === "TODAY" ? "THU" : day.dow, date: String(day.date), title: labInfo.label, ta: slot.taName ?? "", time: rangeFor(slot.time), startsInSec: 20 }, ...u.filter((x) => x.id !== "s1")]));
    }
  };

  const nextSession = booked ? (slot ? `${day.label.split(" ")[0]} ${slot.time} with ${slot.taName?.split(" ")[0]}` : "Sat 8:30 PM with Nusrat") : null;

  return (
    <div className="flex flex-col gap-6">
      <HelpHeader tab="sessions" nextSession={nextSession} />

      <AnimatePresence mode="wait">
        {view === "pick" ? (
          <motion.div key="pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }} className="flex flex-col items-start gap-4 lg:flex-row">
            {/* Left: topic + lab */}
            <section className="flex w-full flex-col gap-6 rounded-[2px] border border-line bg-card p-5 lg:w-[320px] lg:shrink-0">
              <div className="flex flex-col gap-[10px]">
                <span className="font-mono text-[11px] leading-[14px] tracking-[0.04em] text-ink-4">TOPIC</span>
                <LayoutGroup id="topics">
                  <div className="flex flex-wrap gap-1.5">
                    {sessionTopics.map((t) => {
                      const on = topic === t.value;
                      return (
                        <motion.button
                          key={t.value}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setTopic(t.value)}
                          aria-pressed={on}
                          className={cn("relative flex h-7 items-center gap-1.5 rounded-[4px] border pr-[10px] pl-2 text-[13px] leading-4 transition-colors", on ? "border-transparent text-accent" : "border-line text-ink-3 hover:border-line-strong hover:text-ink-2")}
                        >
                          {on && <motion.span layoutId="topic-pill" className="absolute inset-0 rounded-[4px] bg-on-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                          <span className="relative flex">
                            <CourseMark course={t.value} size={14} />
                          </span>
                          <span className="relative">{t.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="ta-lab" className="text-[13px] leading-4 text-ink-2">
                  What do you need help with?
                </label>
                <div className="relative flex h-8 items-center gap-2 rounded-[4px] border border-line bg-raised px-[10px] transition-colors focus-within:border-accent/60 hover:border-line-strong">
                  <CourseMark course={labInfo.course} size={16} />
                  <select id="ta-lab" value={lab} onChange={(e) => setLab(e.target.value)} className="h-full min-w-0 flex-1 appearance-none bg-transparent pr-5 text-[13px] text-ink focus:outline-none">
                    {labOptions.map((l) => (
                      <option key={l.value} value={l.value} className="bg-card">
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-[10px] size-3.5 text-ink-2" strokeWidth={1.8} />
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-line pt-4 text-[12px] leading-4 text-ink-3">
                <Clock className="size-3.5 text-ink-2" strokeWidth={1.8} />
                30 min · 2 per week · free on your plan
              </div>
            </section>

            {/* Right: picker */}
            <section className="w-full min-w-0 rounded-[2px] border border-line bg-card lg:flex-1">
              <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
                <h2 className="text-[14px] leading-5 font-medium text-ink">Pick a time</h2>
                <div className="flex items-center gap-2">
                  <AnimatePresence mode="wait">
                    <motion.span key={week} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="font-mono text-[12px] leading-4 text-ink-4">
                      {weeks[week].range}
                    </motion.span>
                  </AnimatePresence>
                  <WeekBtn label="Previous week" disabled={week === 0} onClick={() => { setWeek(0); setDayKey("19"); setSlotTime(null); }}>
                    <ChevronLeft />
                  </WeekBtn>
                  <WeekBtn label="Next week" disabled={week === weeks.length - 1} onClick={() => { setWeek(1); setDayKey(weeks[1].days[0].key); setSlotTime(null); }}>
                    <ChevronRight />
                  </WeekBtn>
                </div>
              </header>

              {/* Date strip */}
              <LayoutGroup id="days">
                <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 sm:px-5">
                  {days.map((d) => {
                    const on = d.key === day.key;
                    return (
                      <button
                        key={d.key}
                        disabled={d.full}
                        onClick={() => {
                          setDayKey(d.key);
                          setSlotTime(null);
                        }}
                        className={cn(
                          "relative flex min-w-[64px] flex-1 flex-col items-center gap-1 rounded-[2px] border py-[10px] transition-colors",
                          d.today && !on ? "border-[#3A3C33]" : "border-transparent",
                          !on && !d.full && "hover:bg-raised",
                          d.full && "cursor-not-allowed opacity-50",
                        )}
                      >
                        {on && <motion.span layoutId="day-pill" className="absolute inset-[-1px] rounded-[2px] bg-on-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                        <span className={cn("relative font-mono text-[11px] leading-[14px]", on ? "text-accent" : "text-ink-3")}>{d.dow}</span>
                        <span className={cn("relative text-[16px] leading-5 font-medium", on ? "text-accent" : d.today ? "text-ink" : "text-ink-2")}>{d.date}</span>
                        <span className={cn("relative font-mono text-[11px] leading-[14px]", on ? "text-accent" : "text-ink-4")}>{d.full ? "Full" : `${d.open} open`}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              {/* Slots */}
              <div className="flex flex-col gap-3 px-4 pt-1 pb-5 sm:px-5">
                <span className="font-mono text-[11px] leading-[14px] tracking-[0.04em] text-ink-4">{day.label.toUpperCase()} · EVENING</span>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${week}-${day.key}`}
                    initial="hidden"
                    animate="show"
                    exit={{ opacity: 0 }}
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.025 } } }}
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {day.slots.map((s) => (
                      <SlotButton key={s.time} s={s} on={slotTime === s.time && !s.taken} onClick={() => setSlotTime(s.time)} />
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              <footer className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-4 py-4 sm:px-5">
                <span className="font-mono text-[12px] leading-4 text-ink-4">Asia/Dhaka (GMT+6)</span>
                <button className="flex-1 text-left text-[13px] leading-4 text-ink-3 underline underline-offset-2 transition-colors hover:text-ink">Prefer a specific TA?</button>
                <AnimatePresence>
                  {slot && (
                    <motion.span initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="hidden font-mono text-[12px] text-ink-3 md:inline">
                      {day.label.split(" ")[0]} {slot.time} · {slot.taName?.split(" ")[0]}
                    </motion.span>
                  )}
                </AnimatePresence>
                <Button variant="primary" disabled={!slot} onClick={() => setConfirmOpen(true)} className="w-full sm:w-auto">
                  Continue
                </Button>
              </footer>
            </section>
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-6">
            {view === "booked" && (
              <BookedBanner
                ta={slot?.taName ?? "Nusrat Jahan"}
                detail={slot ? `${day.label} · ${slot.time} · 30 min · ${labInfo.label}` : "Sat 19 Dec · 8:30 PM · 30 min · Lab 04 · Users and groups"}
                onCalendar={addToCalendar}
                onDone={() => setView("upcoming")}
              />
            )}
            <SessionList
              title="Upcoming"
              meta={`${upcoming.length} booked · 0 left this week`}
              rows={upcoming}
              upcoming
              footer="Join opens 5 min before start"
              onCancel={(id) => {
                const removed = upcoming.find((x) => x.id === id);
                const dayName = removed ? removed.dow.charAt(0) + removed.dow.slice(1).toLowerCase() : "";
                const index = upcoming.findIndex((x) => x.id === id);
                setUpcoming((u) => u.filter((x) => x.id !== id));
                toast.warning("Session cancelled", {
                  description: removed ? `${dayName} ${removed.date} with ${removed.ta.split(" ")[0]} · slot released` : "Slot released",
                  duration: 6000,
                  action: removed
                    ? {
                        label: "Undo",
                        onClick: () => {
                          setUpcoming((u) => (u.some((x) => x.id === id) ? u : [...u.slice(0, index), removed, ...u.slice(index)]));
                          toast.success("Booking restored", { description: `${dayName} ${removed.date} · ${removed.time}` });
                        },
                      }
                    : undefined,
                });
              }}
              onReschedule={(id) => {
                const s0 = upcoming.find((x) => x.id === id);
                setView("pick");
                toast.info("Pick a new time", { description: s0 ? `Your ${s0.dow} ${s0.date} slot stays booked until you confirm a new one.` : undefined });
              }}
              onJoin={(title) => {
                toast.promise(new Promise((r) => setTimeout(r, 1200)), { loading: "Connecting you to the session…", success: `You're in · ${title}`, error: "Couldn't join" });
              }}
            />
            {view === "upcoming" && <SessionList title="Past" meta="6 sessions · 3h total" rows={pastSessions} onFeedback={(stars) => toast.success("Thanks for the feedback", { description: `You rated the session ${stars}/5. It helps TAs get better.` })} />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* S02 · Confirm */}
      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} labelledBy="confirm-title">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="confirm-title" className="text-[15px] leading-5 font-medium text-ink">
            Confirm booking
          </h2>
          <button onClick={() => setConfirmOpen(false)} aria-label="Close" className="flex size-8 items-center justify-center rounded-[4px] text-ink-2 hover:bg-raised hover:text-ink">
            <X className="size-3.5" strokeWidth={1.8} />
          </button>
        </header>
        <div className="mx-5 mt-5 rounded-[2px] border border-[var(--c-line-strong)] bg-raised">
          <div className="flex items-center gap-3 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[2px] bg-on-accent text-[13px] font-medium text-accent">{slot?.ta ?? "NJ"}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[14px] leading-5 font-medium text-ink">{slot?.taName ?? "Nusrat Jahan"}</span>
              <span className="font-mono text-[12px] leading-4 text-ink-3">{slot ? `${day.label.split(" ").slice(0, 3).join(" ")} · ${slot.time} · 30 min` : "Sat 19 Dec · 8:30 PM · 30 min"}</span>
            </div>
            <span className="rounded-[2px] bg-success-tint px-1.5 py-0.5 font-mono text-[11px] leading-[14px] text-success">Free</span>
          </div>
          <div className="flex items-center gap-2 border-t border-[var(--c-line-strong)] px-3 py-[10px]">
            <CourseMark course={labInfo.course} size={16} />
            <span className="text-[13px] leading-4 text-ink-2">{labInfo.label}</span>
          </div>
        </div>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <label htmlFor="ta-notes" className="text-[13px] leading-4 text-ink-2">
                Notes
              </label>
              <span className="font-mono text-[11px] leading-4 text-ink-4">Optional</span>
            </div>
            <textarea
              id="ta-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="usermod -aG keeps failing on step 3…"
              className="h-[88px] resize-none rounded-[4px] border border-line bg-raised px-[10px] py-2 text-[13px] leading-5 text-ink placeholder:text-ink-4 focus:border-accent/60 focus:outline-none"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[13px] leading-4 text-ink-2 select-none">
            <button type="button" role="checkbox" aria-checked={shareSession} onClick={() => setShareSession((v) => !v)} className={cn("flex size-4 items-center justify-center rounded-[2px] border transition-colors", shareSession ? "border-accent bg-accent" : "border-line-strong")}>
              {shareSession && (
                <svg viewBox="0 0 16 16" className="size-2.5" aria-hidden>
                  <motion.path d="M3.5 8.5l3 3 6-7" fill="none" stroke="var(--c-on-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                </svg>
              )}
            </button>
            Share my last machine session
          </label>
        </div>
        <footer className="flex items-center justify-end gap-2 border-t border-line px-5 py-4">
          <Button onClick={() => setConfirmOpen(false)}>Back</Button>
          <Button variant="primary" onClick={confirm} disabled={booking} className="min-w-[132px]">
            {booking ? "Booking…" : "Confirm booking"}
          </Button>
        </footer>
      </Modal>

    </div>
  );
}

function rangeFor(t: string) {
  const [hm, ap] = t.split(" ");
  const [h, m] = hm.split(":").map(Number);
  const end = m === 30 ? `${h + 1}:00` : `${h}:30`;
  return `${hm} – ${end} ${ap}`;
}

function WeekBtn({ label, children, ...rest }: { label: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button aria-label={label} className="flex size-8 items-center justify-center rounded-[4px] border border-[var(--c-line-strong)] text-ink-2 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink disabled:opacity-35 [&_svg]:size-3.5" {...rest}>
      {children}
    </button>
  );
}

function SlotButton({ s, on, onClick }: { s: Slot; on: boolean; onClick: () => void }) {
  return (
    <motion.button
      variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
      whileTap={s.taken ? undefined : { scale: 0.97 }}
      disabled={s.taken}
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "relative flex h-10 items-center gap-2 rounded-[4px] border pr-1.5 pl-3 text-left transition-colors",
        s.taken ? "cursor-not-allowed border-line-soft bg-[var(--c-card)]" : on ? "border-accent bg-on-accent" : "border-[var(--c-line-strong)] hover:border-line-strong hover:bg-raised",
      )}
    >
      <span className={cn("flex-1 font-mono text-[12px] leading-4", s.taken ? "text-ink-4 line-through" : on ? "text-accent" : "text-ink-2")}>{s.time}</span>
      {s.ta && (
        <motion.span layout className={cn("flex size-5 items-center justify-center rounded-[2px] text-[10px] leading-3 font-medium", on ? "bg-accent font-semibold text-on-accent" : "bg-raised text-ink-3")} title={s.taName}>
          {s.ta}
        </motion.span>
      )}
    </motion.button>
  );
}

function BookedBanner({ ta, detail, onCalendar, onDone }: { ta: string; detail: string; onCalendar: () => void; onDone: () => void }) {
  return (
    <motion.section initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="flex flex-wrap items-center gap-5 rounded-[2px] border border-line bg-card p-5 sm:p-7">
      <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="flex size-12 shrink-0 items-center justify-center rounded-[2px] bg-success-tint">
        <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden>
          <motion.path d="M3.5 8.5l3 3 6-7" fill="none" stroke="var(--c-success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }} />
        </svg>
      </motion.span>
      <div className="flex min-w-0 flex-1 basis-[220px] flex-col gap-1.5">
        <h2 className="text-[18px] leading-5 font-medium tracking-[-0.01em] text-ink">You&apos;re booked with {ta.split(" ")[0]}</h2>
        <p className="font-mono text-[12px] leading-4 text-ink-3">{detail}</p>
      </div>
      <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
        <Button onClick={onCalendar} className="border-[var(--c-line-strong)]">
          <CalendarPlus className="size-3.5" strokeWidth={1.8} />
          Add to calendar
        </Button>
        <Button variant="primary" onClick={onDone}>
          Done
        </Button>
      </div>
    </motion.section>
  );
}

/** Join button that unlocks when the countdown hits zero. */
function JoinButton({ startsInSec, onJoin }: { startsInSec?: number; onJoin?: () => void }) {
  const [left, setLeft] = useState(startsInSec ?? Infinity);
  useEffect(() => {
    if (!Number.isFinite(left) || left <= 0) return;
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const live = left <= 0;
  const soon = Number.isFinite(left) && !live;
  return (
    <motion.button
      disabled={!live}
      onClick={() => live && onJoin?.()}
      animate={live ? { scale: [1, 1.06, 1] } : {}}
      transition={{ duration: 0.4 }}
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-[4px] px-3 text-[13px] leading-4 transition-colors",
        live ? "bg-success text-[var(--c-on-success)] hover:brightness-110" : "cursor-not-allowed bg-[var(--c-raised)] text-ink-4",
      )}
      title={live ? "Join now" : "Join opens 5 min before start"}
    >
      <Video className="size-3" strokeWidth={1.8} />
      {live ? "Join" : soon ? <span className="font-mono text-[12px] tabular-nums">Join in 0:{String(left).padStart(2, "0")}</span> : "Join"}
    </motion.button>
  );
}

function RowMenu({ onCancel, onReschedule }: { onCancel: () => void; onReschedule?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button aria-label="More" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex size-8 items-center justify-center rounded-[4px] border border-[var(--c-line-strong)] text-ink-2 transition-colors hover:bg-raised hover:text-ink">
        <Ellipsis className="size-3.5" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute top-[calc(100%+4px)] right-0 z-20 w-40 rounded-[4px] border border-line-strong bg-raised p-1 shadow-xl shadow-black/50">
            <button onClick={() => { setOpen(false); onReschedule?.(); }} className="flex h-8 w-full items-center rounded-[3px] px-2 text-[13px] text-ink-2 hover:bg-pill hover:text-ink">Reschedule</button>
            <button onClick={() => { setOpen(false); onCancel(); }} className="flex h-8 w-full items-center rounded-[3px] px-2 text-[13px] text-danger hover:bg-danger-tint">Cancel session</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Rating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={cn("size-3.5", i < value ? "fill-ink-2 text-ink-2" : "text-ink-3")} strokeWidth={1.6} />
        ))}
      </span>
      <span className="font-mono text-[12px] text-ink-3">You rated {value}/5</span>
    </span>
  );
}

function FeedbackStars({ onRate }: { onRate: (stars: number) => void }) {
  const [hover, setHover] = useState(0);
  const [value, setValue] = useState(0);
  const [open, setOpen] = useState(false);
  if (value) return <Rating value={value} />;
  if (!open)
    return (
      <Button className="text-ink" onClick={() => setOpen(true)}>
        Leave feedback
      </Button>
    );
  return (
    <span className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.button key={i} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} aria-label={`${i + 1} stars`} onMouseEnter={() => setHover(i + 1)} onClick={() => { setValue(i + 1); onRate(i + 1); }}>
          <Star className={cn("size-5", i < hover ? "fill-warning text-warning" : "text-ink-3")} strokeWidth={1.6} />
        </motion.button>
      ))}
    </span>
  );
}

function SessionList({
  title,
  meta,
  rows,
  upcoming,
  footer,
  onCancel,
  onReschedule,
  onJoin,
  onFeedback,
}: {
  title: string;
  meta: string;
  rows: Session[];
  upcoming?: boolean;
  footer?: string;
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
  onJoin?: (title: string) => void;
  onFeedback?: (stars: number) => void;
}) {
  const list = useMemo(() => rows, [rows]);
  return (
    <section className="rounded-[2px] border border-line bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-[14px] sm:px-5">
        <h2 className="text-[14px] leading-5 font-medium text-ink">{title}</h2>
        <span className="font-mono text-[12px] leading-4 text-ink-4">{meta}</span>
      </header>
      <ul>
        <AnimatePresence initial={true}>
          {list.map((s, i) => {
            const accent = upcoming && i === 0;
            return (
              <motion.li
                key={s.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-[48px_1fr] items-center gap-x-4 gap-y-3 border-b border-line px-4 py-4 last:border-b-0 sm:px-5 md:flex"
              >
                <span className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-[2px]", accent ? "bg-accent-tint" : "bg-[var(--c-raised)]")}>
                  <span className={cn("font-mono text-[10px] leading-3", accent ? "text-accent" : "text-ink-3")}>{s.dow}</span>
                  <span className={cn("text-[18px] leading-[22px] font-medium", accent ? "text-accent" : "text-ink")}>{s.date}</span>
                </span>
                <div className="flex min-w-0 flex-col gap-1 md:flex-1">
                  <span className="truncate text-[14px] leading-5 font-medium text-ink">{s.title}</span>
                  <span className="text-[13px] leading-4 text-ink-3">with {s.ta}</span>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
                  <span className="shrink-0 font-mono text-[12px] leading-4 text-ink-2 md:w-[140px]">{s.time}</span>
                  <div className="flex shrink-0 items-center justify-end gap-2 md:w-[200px]">
                    {upcoming ? (
                      <>
                        <JoinButton startsInSec={s.startsInSec} onJoin={() => onJoin?.(s.title)} />
                        <RowMenu onCancel={() => onCancel?.(s.id)} onReschedule={() => onReschedule?.(s.id)} />
                      </>
                    ) : s.rating ? (
                      <Rating value={s.rating} />
                    ) : (
                      <FeedbackStars onRate={(n) => onFeedback?.(n)} />
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {footer && (
        <div className="border-t border-line px-4 py-[10px] font-mono text-[11px] leading-[14px] text-ink-4 sm:px-5">
          {footer}
        </div>
      )}
    </section>
  );
}
