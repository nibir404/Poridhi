"use client";

import { motion } from "framer-motion";
import { createContext, isValidElement, useContext, useEffect, useMemo, useRef } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./GuidePanel";

export type GuideStep = { n: number; id: string; label: string };

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[`*_]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function Anchor({ id }: { id: string }) {
  return (
    <a href={`#${id}`} aria-label="Link to this section" className="ml-2 font-normal text-ink-4 opacity-0 transition-opacity group-hover/h:opacity-100 hover:text-ink-3 focus-visible:opacity-100">
      #
    </a>
  );
}

/** Run handler for bash blocks, passed by context so the markdown tree stays mounted across re-renders. */
const RunCtx = createContext<{ onRun?: (cmd: string) => void; runDisabled?: boolean }>({});

function MdCode({ lang, code }: { lang?: string; code: string }) {
  const { onRun, runDisabled } = useContext(RunCtx);
  const runnable = lang === "bash" || lang === "sh" || lang === "shell" || (!lang && !code.includes("\n"));
  const first = code.split("\n").find((l) => l.trim() && !l.trim().startsWith("#")) ?? "";
  return <CodeBlock lang={lang ?? "text"} code={code} onRun={runnable && onRun ? () => onRun(first.trim()) : undefined} runDisabled={runDisabled} />;
}

type Props = {
  markdown: string;
  /** Where `images/<name>` resolves to. */
  imageBase: string;
  /** Run a bash block in the terminal. */
  onRun?: (cmd: string) => void;
  runDisabled?: boolean;
  /** Rendered after the guide (Check my work). */
  footer?: React.ReactNode;
  onActiveStep?: (n: number) => void;
  /** Headings that drive the step progress (matched by heading id). */
  steps?: GuideStep[];
};

/**
 * Hides the README's repo-only header that sits right under the title: the
 * Kubernetes lab's "> **Module:** … · **Duration:** …" quote block, and the
 * Gemini labs' "Poridhi Labs · Level: … · Time: …" line. That info already
 * shows in the workspace, and its relative links (e.g. images/) only work on
 * GitHub. The README files stay unchanged; everything else renders verbatim.
 */
export function withoutRepoHeader(md: string): string {
  const lines = md.split("\n");
  const h1 = lines.findIndex((l) => /^#\s/.test(l));
  if (h1 < 0) return md;
  let i = h1 + 1;
  while (i < lines.length && lines[i].trim() === "") i++;
  const start = i;
  if (/^>/.test(lines[i] ?? "")) {
    while (i < lines.length && /^>/.test(lines[i])) i++;
  } else if (/^Poridhi Labs\s·\s*Level:/i.test(lines[i] ?? "")) {
    i++;
  } else {
    return md;
  }
  while (i < lines.length && lines[i].trim() === "") i++;
  return [...lines.slice(0, start), ...lines.slice(i)].join("\n");
}

/** Renders a lab README faithfully with the guide panel's typography. */
export function MarkdownGuide({ markdown, imageBase, onRun, runDisabled, footer, onActiveStep, steps }: Props) {
  const root = useRef<HTMLDivElement>(null);

  /* Active step = the last "Step N" heading scrolled past the top of the guide. */
  useEffect(() => {
    const el = root.current;
    const scroller = el?.closest<HTMLElement>("[data-guide-scroll]");
    if (!el || !scroller || !onActiveStep) return;
    const heads = [...el.querySelectorAll<HTMLElement>("h2[data-step]")];
    let last = -1;
    const update = () => {
      const top = scroller.getBoundingClientRect().top + 96;
      let n = 0;
      for (const h of heads) if (h.getBoundingClientRect().top <= top) n = Number(h.dataset.step);
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4 && heads.length) n = Math.max(n, Number(heads[heads.length - 1].dataset.step));
      if (n !== last) {
        last = n;
        onActiveStep(n);
      }
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [onActiveStep]);

  const components = useMemo<Components>(
    () => ({
      h2: ({ children }) => {
        const text = textOf(children);
        const id = slugify(text);
        const step = steps?.find((st) => st.id === id)?.n;
        return (
          <div className="mt-4 border-b border-line pb-2 first:mt-0">
            <h2 id={id} data-step={step} className="group/h scroll-mt-4 text-[19px] leading-6 font-semibold text-ink">
              {children}
              <Anchor id={id} />
            </h2>
          </div>
        );
      },
      h1: ({ children }) => <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em] text-ink sm:text-[28px] sm:leading-[34px]">{children}</h1>,
      h3: ({ children }) => {
        const id = slugify(textOf(children));
        return (
          <h3 id={id} className="group/h mt-2 scroll-mt-4 text-[16px] leading-[22px] font-semibold text-ink">
            {children}
            <Anchor id={id} />
          </h3>
        );
      },
      p: ({ node, children }) => {
        const only = node?.children.length === 1 ? node.children[0] : null;
        if (only && only.type === "element" && only.tagName === "img") return <>{children}</>;
        return <p className="text-[14px] leading-[23px] text-ink-2">{children}</p>;
      },
      img: ({ src, alt }) => {
        const file = typeof src === "string" ? src.replace(/^\.?\/?images\//, "") : "";
        return (
          <figure>
            <div className="overflow-hidden rounded-[6px] border border-line bg-[#151614]">
              {/* eslint-disable-next-line @next/next/no-img-element -- animated SVG, must not be rasterised */}
              <img src={`${imageBase}/${file}`} alt={alt ?? ""} loading="lazy" decoding="async" className="block h-auto w-full" />
            </div>
          </figure>
        );
      },
      ul: ({ children }) => <ul className="flex list-disc flex-col gap-[6px] pl-5 text-[14px] leading-[22px] text-ink-2 marker:text-ink-3">{children}</ul>,
      ol: ({ children }) => <ol className="flex list-decimal flex-col gap-[6px] pl-5 text-[14px] leading-[22px] text-ink-2 marker:font-mono marker:text-[12px] marker:text-ink-3">{children}</ol>,
      li: ({ children }) => <li className="pl-1">{children}</li>,
      strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
      em: ({ children }) => <em className="text-ink">{children}</em>,
      a: ({ href: raw, children }) => {
        const href = raw?.replace(/^\.?\/?images\/?/, `${imageBase}/`);
        return (
        <a href={href} className="text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:decoration-accent" {...(href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
          {children}
        </a>
        );
      },
      hr: () => <hr className="border-line" />,
      blockquote: ({ children }) => (
        <blockquote className="flex flex-col gap-2 rounded-[2px] border border-line bg-card px-[14px] py-[10px] [&_p]:text-[13px] [&_p]:leading-[20px]">{children}</blockquote>
      ),
      pre: ({ node }) => {
        const el = node?.children[0];
        if (!el || el.type !== "element") return null;
        const cls = el.properties?.className;
        const lang = /language-(\w+)/.exec(Array.isArray(cls) ? cls.join(" ") : String(cls ?? ""))?.[1];
        const raw = el.children.map((c) => (c.type === "text" ? c.value : "")).join("");
        return <MdCode lang={lang} code={raw.replace(/\n$/, "")} />;
      },
      code: ({ children }) => <code className="font-mono text-[13px] text-accent">{children}</code>,
      table: ({ children }) => (
        <div data-lenis-prevent className="overflow-x-auto rounded-[2px] border border-line">
          <table className="w-full border-collapse text-left text-[13px] leading-[18px]">{children}</table>
        </div>
      ),
      thead: ({ children }) => <thead className="bg-card">{children}</thead>,
      th: ({ children }) => <th className="px-3 py-2 font-normal whitespace-nowrap text-ink-3">{children}</th>,
      tr: ({ children }) => <tr className="border-t border-line first:border-t-0">{children}</tr>,
      td: ({ children }) => <td className="px-3 py-2 align-top text-ink-2 [&_code]:whitespace-nowrap">{children}</td>,
    }),
    [imageBase, steps],
  );
  const body = useMemo(
    () => (
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {withoutRepoHeader(markdown)}
      </ReactMarkdown>
    ),
    [markdown, components],
  );
  const run = useMemo(() => ({ onRun, runDisabled }), [onRun, runDisabled]);

  return (
    <div ref={root} className="flex flex-col gap-4">
      <RunCtx.Provider value={run}>{body}</RunCtx.Provider>
      {footer}
    </div>
  );
}

/** Sticky "Step 2 of 3" row with one segment per step; clicking a segment jumps to it. */
export function StepProgress({ steps, active }: { steps: GuideStep[]; active: number }) {
  const current = steps.find((s) => s.n === active);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="flex h-[40px] shrink-0 items-center gap-3 border-b border-line bg-window px-4 sm:px-[20px]">
      <span className="shrink-0 font-mono text-[11px] leading-[14px] text-ink-3">{current ? current.n : 0}/{steps.length}</span>
      <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-ink-2">{current ? current.label : "Not started"}</span>
      <div className="flex shrink-0 items-center gap-1" role="list" aria-label="Lab steps">
        {steps.map((s) => (
          <button key={s.id} type="button" role="listitem" onClick={() => go(s.id)} aria-label={`Go to step ${s.n}: ${s.label}`} aria-current={s.n === active ? "step" : undefined} className="group flex h-6 items-center px-0.5">
            <span className="relative block h-1 w-6 overflow-hidden rounded-[2px] bg-line transition-colors group-hover:bg-line-strong sm:w-8">
              <motion.span className="absolute inset-y-0 left-0 rounded-[2px] bg-accent" initial={false} animate={{ width: s.n <= active ? "100%" : "0%" }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
