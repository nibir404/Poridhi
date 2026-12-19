"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useShake } from "@/components/motion/micro";
import { Button } from "@/components/ui";
import { CountUp } from "@/components/motion";
import { cn } from "@/lib/cn";
import { databases as dbSeed, type DbKind, type Lab } from "@/data/lab";
import { CopyIcon, CopyPill } from "../CopyButton";
import { Dialog, DialogHeader } from "../Dialog";
import { IconArrowRight, IconChevronDown, IconClipboardCheck, IconCoins, IconEye, IconEyeOff, IconLoadBalancer, IconPower, IconWarning, MongoLogo, PostgresLogo, RedisLogo } from "../icons";

/* ------------------------- L05.09 Load balancer · Expose ------------------------- */

export function LoadBalancerDialog({ open, onClose, lab, onExposed }: { open: boolean; onClose: () => void; lab: Lab; onExposed: () => void }) {
  const [port, setPort] = useState("8080");
  const [busy, setBusy] = useState(false);
  const [portCtl, shakePort] = useShake();
  const valid = /^\d{2,5}$/.test(port);
  const expose = () => {
    if (!valid) return shakePort();
    if (busy) return;
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      onExposed();
    }, 900);
  };
  return (
    <Dialog open={open} onClose={onClose} label="Load balancer" className="max-w-[640px]">
      <DialogHeader title="Load balancer" sub="Give an app running in your lab a public link." onClose={onClose} />
      <form
        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:px-5 sm:py-[20px]"
        onSubmit={(e) => {
          e.preventDefault();
          expose();
        }}
      >
        <div className="flex flex-[1.4] flex-col gap-2">
          <span className="text-[12px] leading-4 text-ink-3">Target</span>
          <button type="button" className="flex h-8 items-center gap-2 rounded-[4px] border border-line bg-window px-3 text-left transition-colors hover:border-line-strong">
            <span className="flex-1 text-[13px] leading-4 text-ink">This machine</span>
            <span className="font-mono text-[12px] leading-4 text-ink-3">{lab.machine.privateIp}</span>
            <IconChevronDown className="text-ink-3" />
          </button>
        </div>
        <motion.label animate={portCtl} className="flex flex-1 flex-col gap-2">
          <span className={cn("text-[12px] leading-4 transition-colors", valid ? "text-ink-3" : "text-danger")}>Port</span>
          <input
            value={port}
            onChange={(e) => setPort(e.target.value.replace(/[^\d]/g, "").slice(0, 5))}
            inputMode="numeric"
            className={cn("h-8 rounded-[4px] border bg-window px-3 font-mono text-[13px] text-ink transition-[border-color,box-shadow] duration-200 focus:outline-none", valid ? "border-accent focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-accent)_18%,transparent)]" : "border-danger focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-danger)_18%,transparent)]")}
          />
        </motion.label>
        <Button variant="primary" type="submit" aria-disabled={!valid} className={cn("min-w-[84px] px-[14px] text-[14px]", !valid && "opacity-40")}>
          {busy ? <span className="size-3.5 animate-spin rounded-full border-2 border-on-accent/30 border-t-on-accent" /> : "Expose"}
        </Button>
      </form>
      <div className="flex flex-wrap items-center gap-2 px-4 pb-[20px] sm:px-5">
        <span className="text-[12px] leading-4 text-ink-3">Listening now:</span>
        {["8080 nginx", "3000 node"].map((p) => (
          <button key={p} type="button" onClick={() => setPort(p.split(" ")[0])} className={cn("rounded-full border px-[10px] py-1 font-mono text-[12px] leading-4 transition-colors", port === p.split(" ")[0] ? "border-accent/60 text-ink" : "border-line text-ink-2 hover:border-line-strong")}>
            :{p}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-line px-5 py-8 text-center">
        <motion.span animate={{ y: [0, -3, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
          <IconLoadBalancer className="text-ink-3" />
        </motion.span>
        <span className="text-[14px] leading-[18px] font-medium text-ink">No ports exposed yet</span>
        <span className="text-[13px] leading-4 text-ink-3">Start your app, then expose its port. The link opens in a workspace tab.</span>
      </div>
    </Dialog>
  );
}

/* ------------------------------ L05.12 Databases ------------------------------ */

const dbLogo: Record<DbKind, (s: number) => React.ReactNode> = {
  mongodb: (s) => <MongoLogo size={s} />,
  redis: (s) => <RedisLogo size={s} />,
  postgresql: (s) => <PostgresLogo size={s} />,
};

export function DatabasesDialog({ open, onClose, onRunInTerminal }: { open: boolean; onClose: () => void; onRunInTerminal: (cmd: string) => void }) {
  const toast = useToast();
  const [dbs, setDbs] = useState(dbSeed);
  const [pg, setPg] = useState(45);
  const [showPw, setShowPw] = useState(false);
  const starting = dbs.some((d) => d.status === "starting");

  useEffect(() => {
    if (!open || !starting) return;
    const id = setInterval(() => setPg((p) => Math.min(100, p + 4)), 400);
    return () => clearInterval(id);
  }, [open, starting]);
  useEffect(() => {
    if (pg < 100) return;
    const s = dbs.find((x) => x.status === "starting");
    if (!s) return;
    toast.success(`${s.name} is running`, { description: "Connection details are ready below." });
    setDbs((d) => d.map((x) => (x.status === "starting" ? { ...x, status: "running" } : x)));
  }, [pg, dbs, toast]);

  const running = dbs.filter((d) => d.status === "running");
  const launch = (id: DbKind) => {
    setPg(0);
    setDbs((d) => d.map((x) => (x.id === id ? { ...x, status: "starting" } : x)));
  };
  const stop = (id: DbKind) => {
    const d = dbs.find((x) => x.id === id);
    setDbs((all) => all.map((x) => (x.id === id ? { ...x, status: "idle" } : x)));
    if (d) toast.info(`${d.name} stopped`, { description: "Its data was wiped." });
  };
  const conn: Record<DbKind, { host: string; cmd: string }> = {
    redis: { host: "10.0.4.21:6379", cmd: "redis-cli -h 10.0.4.21 -a $REDIS_PASSWORD" },
    mongodb: { host: "10.0.4.22:27017", cmd: "mongosh mongodb://10.0.4.22:27017 -p $MONGO_PASSWORD" },
    postgresql: { host: "10.0.4.23:5432", cmd: "psql -h 10.0.4.23 -U lab -W" },
  };

  return (
    <Dialog open={open} onClose={onClose} label="Databases" className="max-w-[780px]">
      <DialogHeader title="Databases" sub="Runs next to your lab machine. Data is wiped when the session ends." onClose={onClose} />
      <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-5 sm:py-[20px]">
        {dbs.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className={cn("flex flex-col gap-[14px] rounded-[2px] border bg-window p-4 transition-colors", d.status === "running" ? "border-success" : "border-line hover:border-line-strong")}
          >
            <div className="flex items-center gap-[10px]">
              {dbLogo[d.id](24)}
              <span className="text-[15px] leading-[18px] font-semibold text-ink">{d.name}</span>
              <span className="rounded-[2px] border border-line px-[6px] py-[2px] font-mono text-[11px] leading-[14px] text-ink-3">{d.version}</span>
            </div>
            <span className="text-[13px] leading-[19px] text-ink-3">{d.desc}</span>
            {d.status === "idle" && (
              <Button onClick={() => launch(d.id)} disabled={starting} className="w-full border-line bg-line-strong text-ink">
                Launch
              </Button>
            )}
            {d.status === "running" && (
              <span className="flex h-8 items-center justify-center gap-2 rounded-[4px] bg-success/12 text-[13px] leading-4 font-medium text-success">
                <span className="size-[7px] animate-pulse-dot rounded-[4px] bg-success" />
                Running
              </span>
            )}
            {d.status === "starting" && (
              <div className="flex h-8 flex-col justify-center gap-[6px] px-[2px]">
                <div className="flex justify-between">
                  <span className="text-[12px] leading-4 text-ink-2">Starting…</span>
                  <span className="font-mono text-[11px] leading-[14px] text-ink-3 tabular-nums">~{Math.max(1, Math.round(((100 - pg) / 100) * 40))}s</span>
                </div>
                <div className="flex h-1 shrink-0 overflow-hidden rounded-[2px] bg-line-strong">
                  <motion.div className="h-1 rounded-[2px] bg-accent" initial={false} animate={{ width: `${pg}%` }} transition={{ duration: 0.4 }} />
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
      <div className="flex flex-col gap-[10px] px-4 pb-5 sm:px-5">
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">RUNNING · {running.length}</span>
        <AnimatePresence initial={false}>
          {running.map((d) => (
            <motion.div key={d.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-window">
              <div className="flex items-center gap-3 border-b border-line px-4 py-[14px]">
                {dbLogo[d.id](18)}
                <span className="min-w-0 flex-1 truncate text-[14px] leading-[18px] font-medium text-ink">
                  {d.id}-lab · started {d.id === "redis" ? "6 min" : "just now"} ago
                </span>
                <Button onClick={() => stop(d.id)} className="border-line bg-transparent text-[12px] text-danger hover:border-danger/50">
                  Stop
                </Button>
              </div>
              {[
                { k: "Host", v: conn[d.id].host, copy: conn[d.id].host },
                { k: "Password", v: showPw ? "rds-7kq9-x2Pq" : "••••••••••••", copy: "rds-7kq9-x2Pq", pw: true },
              ].map((r) => (
                <div key={r.k} className="flex items-center gap-3 px-4 py-[10px]">
                  <span className="w-[72px] shrink-0 text-[12px] leading-4 text-ink-3 sm:w-[90px]">{r.k}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[12px] leading-4 text-ink">{r.v}</span>
                  {r.pw && (
                    <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"} className="-m-1.5 rounded-[4px] p-1.5 text-ink-3 hover:bg-raised hover:text-ink">
                      {showPw ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    </button>
                  )}
                  <CopyIcon text={r.copy} label={`Copy ${r.k}`} />
                </div>
              ))}
              <div className="flex flex-col gap-2 px-4 pt-[10px] pb-[14px] sm:flex-row sm:items-center sm:gap-3">
                <span className="w-[90px] shrink-0 text-[12px] leading-4 text-ink-3">Connect</span>
                <code className="min-w-0 flex-1 truncate font-mono text-[12px] leading-4 text-accent">{conn[d.id].cmd}</code>
                <button type="button" onClick={() => onRunInTerminal(conn[d.id].cmd)} className="self-start text-[12px] leading-4 text-accent hover:underline sm:self-auto">
                  Run in terminal
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {running.length === 0 && <div className="rounded-[2px] border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-3">Nothing running. Launch a database above.</div>}
      </div>
    </Dialog>
  );
}

/* ---------------------------- L05.13 Machine details ---------------------------- */

export function MachineDetailsDialog({ open, onClose, lab, demoCopied }: { open: boolean; onClose: () => void; lab: Lab; demoCopied?: boolean }) {
  const m = lab.machine;
  return (
    <Dialog open={open} onClose={onClose} label="Machine details" className="max-w-[600px]">
      <DialogHeader title="Machine details" sub="Use the private IP to reach this machine from databases and other services." onClose={onClose} />
      <div className="grid grid-cols-3 gap-2 px-4 pt-4 pb-2 sm:gap-3 sm:px-5 sm:pt-[20px]">
        {[
          ["CPU", m.cpu],
          ["Memory", m.memory],
          ["Storage", m.storage],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-[6px] rounded-[2px] border border-line bg-window p-3 sm:p-[14px]">
            <span className="text-[12px] leading-4 text-ink-3">{k}</span>
            <span className="font-mono text-[14px] leading-[20px] text-ink sm:text-[16px]">{v}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col px-4 pt-2 pb-5 sm:px-5">
        {[
          { k: "Private IP", v: m.privateIp, copy: true },
          { k: "Network ID", v: m.networkId, copy: true, demo: demoCopied },
          { k: "Node", v: m.node },
          { k: "OS", v: m.os },
        ].map((r, i, a) => (
          <div key={r.k} className={cn("flex min-h-[57px] items-center gap-3 py-3", i < a.length - 1 && "border-b border-line")}>
            <span className="w-[90px] shrink-0 text-[13px] leading-4 text-ink-3 sm:w-[110px]">{r.k}</span>
            <span className="min-w-0 flex-1 truncate font-mono text-[13px] leading-4 text-ink">{r.v}</span>
            {r.copy && <CopyPill text={r.v} initialCopied={r.demo} />}
          </div>
        ))}
      </div>
    </Dialog>
  );
}

/* ------------------------------ L05.14 IAM token ------------------------------ */

export function IamTokenDialog({ open, onClose, expires }: { open: boolean; onClose: () => void; expires: string }) {
  const [reveal, setReveal] = useState(false);
  const [gen, setGen] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const toast = useToast();
  const suffixes = ["3f9a", "b71c", "09de", "e44f"];
  const suffix = suffixes[gen % suffixes.length];
  const full = `prd_iam_7kq9Lx2mP0aWc4Ze8Rn${suffix}`;
  const masked = `prd_iam_••••••••••••••••••••${suffix}`;
  return (
    <Dialog open={open} onClose={onClose} label="Poridhi IAM token" className="max-w-[560px]">
      <DialogHeader title="Poridhi IAM token" sub="Lets tools on this machine call Poridhi services as you." onClose={onClose} />
      <div className="flex flex-col gap-4 px-4 pt-4 pb-5 sm:px-5 sm:pt-[20px]">
        <div className="flex flex-col gap-2">
          <span className="text-[12px] leading-4 text-ink-3">Token</span>
          <div className="flex h-[44px] shrink-0 items-center gap-[10px] rounded-[2px] border border-line bg-window px-3">
            <AnimatePresence mode="wait">
              <motion.span key={`${reveal}-${suffix}`} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} className="min-w-0 flex-1 truncate font-mono text-[13px] leading-4 text-ink">
                {reveal ? full : masked}
              </motion.span>
            </AnimatePresence>
            <button type="button" onClick={() => setReveal((v) => !v)} aria-label={reveal ? "Hide token" : "Show token"} className="-m-1.5 rounded-[4px] p-1.5 text-ink-3 hover:bg-raised hover:text-ink">
              {reveal ? <IconEyeOff /> : <IconEye />}
            </button>
            <CopyIcon text={full} size={16} label="Copy token" />
          </div>
          <span className="text-[12px] leading-4 text-ink-3">Expires when this session ends · {expires}</span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-[12px] leading-4 text-ink-3">Already set on the machine as</span>
          <div className="flex h-[36px] shrink-0 items-center justify-between rounded-[2px] border border-line bg-window px-3">
            <code className="font-mono text-[12px] leading-4 text-accent">$PORIDHI_IAM_TOKEN</code>
            <CopyIcon text="$PORIDHI_IAM_TOKEN" label="Copy variable name" />
          </div>
        </div>
        <div className="flex gap-[10px] rounded-[2px] border border-warning/30 bg-warning/8 p-3">
          <IconWarning className="text-warning mt-px" />
          <p className="text-[13px] leading-[19px] text-ink-2">Don&apos;t paste it into chats, repos or screenshots. Anyone with it can act as you until it expires.</p>
        </div>
        <div className="flex flex-col-reverse gap-[10px] xs:flex-row xs:justify-end">
          <Button
            onClick={() => {
              setSpinning(true);
              setTimeout(() => {
                setGen((g) => g + 1);
                setSpinning(false);
                toast.success("New token generated", { description: "The old token stopped working. $PORIDHI_IAM_TOKEN is updated." });
              }, 700);
            }}
            className="border-line bg-transparent px-[14px] text-[14px] text-ink"
          >
            {spinning ? "Generating…" : "Generate new token"}
          </Button>
          <Button variant="primary" onClick={onClose} className="px-[14px] text-[14px]">
            Done
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/* ------------------------------- L05.18 Lab passed ------------------------------- */

const confetti = Array.from({ length: 18 }).map((_, i) => ({
  x: ((i * 53) % 100) - 50,
  d: 0.2 + (i % 6) * 0.12,
  c: ["var(--c-success)", "var(--c-accent)", "var(--c-warning)"][i % 3],
  s: 4 + (i % 3) * 2,
  r: (i * 47) % 360,
}));

export function LabPassedDialog({ open, onClose, lab, onEndSession }: { open: boolean; onClose: () => void; lab: Lab; onEndSession: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} label="Lab passed" scrim="bg-[var(--c-overlay)]" className="max-w-[480px] overflow-hidden shadow-[0_24px_80px_#00000099]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[260px] overflow-hidden" aria-hidden>
        {confetti.map((p, i) => (
          <motion.span
            key={i}
            className="absolute top-[72px] left-1/2 rounded-[1px]"
            style={{ width: p.s, height: p.s * 1.6, background: p.c, rotate: p.r }}
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], x: p.x * 4, y: [0, -40 - (i % 4) * 14, 120], rotate: p.r + 220 }}
            transition={{ duration: 2.2, delay: p.d, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
      <div className="relative flex flex-col items-center gap-[20px] px-5 pt-[36px] pb-[28px] sm:px-[36px]" style={{ backgroundImage: "radial-gradient(ellipse 70% 45% at 50% 0%, color-mix(in oklab, var(--color-success) 15%, transparent) 0%, transparent 100%)" }}>
        <div className="relative flex size-16 items-center justify-center">
          <motion.span className="absolute inset-0 rounded-full border border-success/40" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 1.6, repeat: 2, ease: "easeOut", delay: 0.3 }} />
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="flex size-16 items-center justify-center rounded-full border border-success/40 bg-success/12">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
              <motion.path d="M20 6 9 17l-5-5" stroke="var(--c-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.25 }} />
            </svg>
          </motion.div>
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <motion.h2 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">
            Lab passed
          </motion.h2>
          <p className="text-[14px] leading-[18px] text-ink-3">{lab.title} · all {lab.tasks ?? 4} tasks checked</p>
        </div>
        <div className="flex w-full rounded-[2px] border border-line">
          <div className="flex flex-1 flex-col items-center gap-1 border-r border-line p-3 sm:p-[14px]">
            <div className="flex items-center gap-[6px]">
              <IconCoins className="text-warning" />
              <CountUp value={20} prefix="+" className="text-[20px] leading-6 font-medium text-warning" />
            </div>
            <span className="text-[12px] leading-4 text-ink-3">coins</span>
          </div>
          <div className="flex flex-1 flex-col items-center gap-1 border-r border-line p-3 sm:p-[14px]">
            <span className="font-mono text-[20px] leading-6 text-ink">
              <CountUp value={36} />m
            </span>
            <span className="text-center text-[12px] leading-4 text-ink-3">lab time used</span>
          </div>
          <div className="flex flex-1 flex-col items-center gap-1 p-3 sm:p-[14px]">
            <span className="font-mono text-[20px] leading-6 text-ink">{lab.labsInModule ?? "2/11"}</span>
            <span className="text-center text-[12px] leading-4 text-ink-3">labs in module</span>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 rounded-[2px] border border-dashed border-accent/50 bg-on-accent px-4 py-[14px]">
          <IconClipboardCheck className="text-accent" />
          <p className="text-[13px] leading-[19px] text-ink">
            One more lab until the <span className="text-accent">{lab.checkpoint}</span> checkpoint exam.
          </p>
        </div>
        <div className="flex w-full flex-col gap-[10px]">
          <Link href={lab.nextLabHref ?? "/lab/introduction-to-bash-scripting?state=ready"} className="group inline-flex h-8 w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-3 text-[14px] font-medium text-on-accent transition-[background-color,box-shadow] hover:bg-accent-hover btn-sheen active:scale-[0.98]">
            <span className="truncate">Next lab: {lab.nextLab}</span>
            <span className="transition-transform group-hover:translate-x-0.5">
              <IconArrowRight className="text-on-accent" />
            </span>
          </Link>
          <div className="flex flex-col gap-[10px] xs:flex-row">
            <Button onClick={onClose} className="flex-1 border-line bg-transparent text-ink">
              Keep the machine running
            </Button>
            <Button onClick={onEndSession} className="flex-1 border-line bg-transparent text-ink">
              End session
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}

/* ------------------------------- L05.19 End session ------------------------------- */

export function EndSessionDialog({ open, onClose, onConfirm, used, tasks }: { open: boolean; onClose: () => void; onConfirm: () => void; used: string; tasks: string }) {
  const [ending, setEnding] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} label="End this session?" scrim="bg-[var(--c-overlay)]" className="max-w-[440px] shadow-[0_24px_80px_#00000099]">
      <div className="flex flex-col gap-[20px] p-5 sm:p-[28px]">
        <motion.div initial={{ scale: 0.8, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 320, damping: 16 }} className="flex size-[44px] items-center justify-center rounded-[2px] border border-danger/40 bg-danger/10">
          <IconPower size={20} className="text-danger" />
        </motion.div>
        <div className="flex flex-col gap-2">
          <h2 className="text-[20px] leading-6 font-medium text-ink">End this session?</h2>
          <p className="text-[14px] leading-[21px] text-ink-3">The machine and the AWS sandbox shut down and lab time stops. Files on the machine are not kept. Save anything you need first.</p>
        </div>
        <div className="flex rounded-[2px] border border-line">
          {[
            ["Used this session", used],
            ["Left on this lab", "29h 24m"],
            ["Tasks", tasks],
          ].map(([k, v], i) => (
            <div key={k} className={cn("flex flex-1 flex-col justify-between gap-1 px-3 py-3 sm:px-[14px]", i < 2 && "border-r border-line")}>
              <span className="text-[12px] leading-4 text-ink-3">{k}</span>
              <span className="font-mono text-[15px] leading-[20px] text-ink sm:text-[16px]">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col-reverse gap-[10px] xs:flex-row">
          <Button onClick={onClose} className="flex-1 border-line bg-transparent text-[14px] text-ink">
            Keep working
          </Button>
          <Button
            onClick={() => {
              setEnding(true);
              setTimeout(onConfirm, 900);
            }}
            className="flex-1 border-0 bg-danger text-[14px] text-[var(--c-on-danger)] hover:brightness-110"
          >
            {ending ? "Shutting down…" : "End session"}
          </Button>
        </div>
        <p className="text-center text-[12px] leading-4 text-ink-3">You can start a new session on this lab any time.</p>
      </div>
    </Dialog>
  );
}

