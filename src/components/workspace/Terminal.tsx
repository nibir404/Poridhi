"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** `p` is the raw prompt the command was typed at (set when a `prompt` override was active). */
export type TermLine = { kind: "cmd"; text: string; p?: string } | { kind: "out"; text: string } | { kind: "err"; text: string };

type Props = {
  /** Lines already in the scrollback (typed out when `animate`). */
  script?: TermLine[];
  animate?: boolean;
  /** Canned outputs for typed commands. */
  commands?: Record<string, string>;
  /** Custom handler; return undefined to fall back to `commands`. */
  onCommand?: (cmd: string) => string | TermLine[] | undefined;
  user?: string;
  host?: string;
  /** Faded scrollback, input disabled (connection lost). */
  dim?: boolean;
  disabled?: boolean;
  size?: "md" | "sm";
  autoFocus?: boolean;
  className?: string;
  ariaLabel?: string;
  /** Run a command programmatically; change `id` to run again. `type` types it into the prompt first. */
  inject?: { id: number; cmd: string; type?: boolean } | null;
  /** Raw prompt override, e.g. "root@my-nginx:/#" while inside a container shell. */
  prompt?: string;
  /** Keep long lines (tables) on one line and scroll sideways instead of wrapping. */
  nowrap?: boolean;
};

const TYPE_MS = 26;

export function Prompt({ user = "ubuntu", host = "lab" }: { user?: string; host?: string }) {
  return (
    <>
      <span className="text-success">
        {user}@{host}
      </span>
      <span className="text-ink-3">:~$</span>
    </>
  );
}

/** Renders a raw prompt string: "user@host" in green, the rest muted. */
export function RawPrompt({ text }: { text: string }) {
  const at = text.indexOf("@");
  const colon = text.indexOf(":");
  if (at < 0 || colon < at) return <span className="text-ink-3">{text}</span>;
  return (
    <>
      <span className="text-success">{text.slice(0, colon)}</span>
      <span className="text-ink-3">{text.slice(colon)}</span>
    </>
  );
}

/**
 * A fake, lightweight interactive terminal: types a scripted session, then accepts
 * input for a few demo commands (anything else → "command not found").
 */
export function Terminal({ script = [], animate = false, commands = {}, onCommand, user = "ubuntu", host = "lab", dim, disabled, size = "md", autoFocus, className, ariaLabel = "Terminal", inject, prompt, nowrap }: Props) {
  const [lines, setLines] = useState<TermLine[]>(animate ? [] : script);
  const [typing, setTyping] = useState<{ i: number; chars: number } | null>(animate && script.length ? { i: 0, chars: 0 } : null);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [echo, setEcho] = useState(0);
  /** Lines at index >= baseline arrived after mount and get the slide-in. */
  const baseline = useRef(animate ? 0 : script.length);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  /* Typing animation for the scripted session. */
  useEffect(() => {
    if (!typing) return;
    const line = script[typing.i];
    if (!line) {
      setTyping(null);
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (line.kind === "cmd" && typing.chars < line.text.length) {
      t = setTimeout(() => setTyping({ i: typing.i, chars: typing.chars + Math.max(1, Math.round(line.text.length / 40)) }), TYPE_MS);
    } else {
      t = setTimeout(
        () => {
          setLines((l) => [...l, line]);
          setTyping(typing.i + 1 < script.length ? { i: typing.i + 1, chars: 0 } : null);
        },
        line.kind === "cmd" ? 260 : 120,
      );
    }
    return () => clearTimeout(t);
  }, [typing, script]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, typing, value]);

  useEffect(() => {
    if (autoFocus && !disabled) input.current?.focus({ preventScroll: true });
  }, [autoFocus, disabled]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    const next: TermLine[] = [prompt ? { kind: "cmd", text: raw, p: prompt } : { kind: "cmd", text: raw }];
    if (cmd) setHistory((h) => [...h, cmd]);
    setHIdx(-1);
    setEcho((n) => n + 1);
    if (cmd === "clear") {
      baseline.current = 0;
      setLines([]);
      return;
    }
    if (cmd) {
      const custom = onCommand?.(cmd);
      if (Array.isArray(custom)) next.push(...custom);
      else if (typeof custom === "string") next.push({ kind: "out", text: custom });
      else if (commands[cmd] !== undefined) next.push({ kind: "out", text: commands[cmd] });
      else if (cmd.startsWith("echo ")) next.push({ kind: "out", text: cmd.slice(5).replace(/^["']|["']$/g, "") });
      else if (cmd.startsWith("cd")) {
        /* silently succeed */
      } else next.push({ kind: "err", text: `${cmd.split(/\s+/)[0]}: command not found` });
    }
    setLines((l) => [...l, ...next]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = hIdx < 0 ? history.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(i);
      setValue(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < 0) return;
      const i = hIdx + 1;
      if (i >= history.length) {
        setHIdx(-1);
        setValue("");
      } else {
        setHIdx(i);
        setValue(history[i]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      baseline.current = 0;
      setLines([]);
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      setLines((l) => [...l, { kind: "cmd", text: `${value}^C` }]);
      setValue("");
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
    }
  };

  /* Commands pushed from outside (e.g. "Run in terminal"). */
  const lastInject = useRef<number | null>(null);
  const [autoType, setAutoType] = useState<{ cmd: string; n: number } | null>(null);
  useEffect(() => {
    if (!inject || inject.id === lastInject.current) return;
    lastInject.current = inject.id;
    if (inject.type) {
      setAutoType({ cmd: inject.cmd, n: 0 });
      input.current?.focus({ preventScroll: true });
    } else run(inject.cmd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inject]);

  /* Typed injection: the command appears in the prompt a few characters at a time, then runs. */
  useEffect(() => {
    if (!autoType || typing) return;
    const { cmd, n } = autoType;
    const t = setTimeout(
      () => {
        if (n >= cmd.length) {
          setAutoType(null);
          setValue("");
          run(cmd);
          return;
        }
        const next = Math.min(cmd.length, n + Math.max(1, Math.round(cmd.length / 28)));
        setValue(cmd.slice(0, next));
        setAutoType({ cmd, n: next });
      },
      n >= cmd.length ? 220 : 22,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoType, typing]);

  const busy = !!typing;
  const text = size === "sm" ? "text-[13px] leading-[21px]" : "text-[14px] leading-[22px]";
  const typingLine = typing ? script[typing.i] : null;

  return (
    <div
      ref={scroller}
      data-lenis-prevent
      role="log"
      aria-label={ariaLabel}
      onClick={() => {
        if (window.getSelection()?.toString()) return;
        input.current?.focus({ preventScroll: true });
      }}
      className={cn("min-h-0 flex-1 cursor-text overflow-y-auto font-mono", nowrap ? "overflow-x-auto" : "break-all", size === "sm" ? "px-4 py-[6px]" : "px-4 py-4 sm:px-6 sm:py-[20px]", className)}
    >
      <div className={cn("flex flex-col transition-opacity duration-500", size === "md" && "gap-[6px]", dim && "opacity-40")}>
        {lines.map((l, i) => (
          <motion.div
            key={i}
            initial={i >= baseline.current ? { opacity: 0, y: l.kind === "cmd" ? 0 : 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1], delay: l.kind === "cmd" ? 0 : 0.04 }}
            className={cn(text, nowrap && l.kind !== "cmd" ? "w-max min-w-full whitespace-pre" : "whitespace-pre-wrap", l.kind === "cmd" ? "text-ink" : l.kind === "err" ? "text-danger" : "text-ink-3")}
          >
            {l.kind === "cmd" ? (
              <>
                {l.p ? <RawPrompt text={l.p} /> : <Prompt user={user} host={host} />} {l.text}
              </>
            ) : (
              l.text
            )}
          </motion.div>
        ))}
        {typingLine?.kind === "cmd" && typing && (
          <div className={cn(text, "whitespace-pre-wrap text-ink")}>
            <Prompt user={user} host={host} /> {typingLine.text.slice(0, typing.chars)}
            <span className="ml-px inline-block h-[1.05em] w-[0.6em] translate-y-[2px] bg-ink" />
          </div>
        )}
        {!busy && (
          <div className={cn(text, "relative whitespace-pre-wrap text-ink")}>
            {/* Echo ripple: a soft band sweeps the prompt line on Enter. */}
            <AnimatePresence>
              {echo > 0 && (
                <motion.span
                  key={echo}
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-2 right-0 rounded-[2px] bg-[linear-gradient(90deg,color-mix(in_srgb,var(--c-success)_14%,transparent),transparent_70%)]"
                  initial={{ opacity: 1, scaleX: 0.2 }}
                  animate={{ opacity: 0, scaleX: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ originX: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </AnimatePresence>
            <span className={cn("relative transition-[text-shadow,filter] duration-300", focused && "[text-shadow:0_0_10px_color-mix(in_srgb,var(--c-success)_45%,transparent)]")}>
              {prompt ? <RawPrompt text={prompt} /> : <Prompt user={user} host={host} />}
            </span>{" "}
            <span className="relative">{value}</span>
            {!disabled && <span aria-hidden className={cn("relative ml-px inline-block h-[1.05em] w-[0.6em] translate-y-[2px]", focused ? "animate-[blink_1.1s_steps(1)_infinite] bg-ink" : "border border-ink-3")} />}
            <input
              ref={input}
              value={value}
              disabled={disabled}
              onChange={(e) => !autoType && setValue(e.target.value)}
              onKeyDown={onKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              aria-label="Terminal input"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="absolute inset-0 h-full w-full cursor-text text-[16px] opacity-0"
            />
          </div>
        )}
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
