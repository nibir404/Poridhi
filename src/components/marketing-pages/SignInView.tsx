"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Mail, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { Magnetic } from "@/components/motion";
import { demoAccount, enterDemo } from "@/components/demo/demo";

type S = "default" | "sending" | "sent" | "invalid" | "expired" | "oauth";

export function SignInView() {
  const initial = useScreenState<S>("default");
  const [status, setStatus] = useState<S>(initial);
  const [email, setEmail] = useState("");
  const [provider, setProvider] = useState<"google" | "github" | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const router = useRouter();
  const [entering, setEntering] = useState(false);

  /** Demo access: front-end only, signs in as the dummy learner and opens the dashboard. */
  const goDemo = (to = "/app") => {
    setEntering(true);
    enterDemo();
    router.push(to);
  };

  useEffect(() => {
    setStatus(initial);
    setEmail(initial === "default" ? "" : initial === "invalid" ? "rafiq@gmail" : "rafiq@example.com");
    setProvider(initial === "oauth" ? "github" : null);
    if (initial === "sent") setResendIn(30);
  }, [initial]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setStatus("invalid");
    setStatus("sending");
    window.setTimeout(() => {
      setStatus("sent");
      setResendIn(30);
    }, 1100);
  };

  const oauth = (p: "google" | "github") => {
    setProvider(p);
    setStatus("oauth");
    // Demo build: pretend the provider round-trip succeeded.
    window.setTimeout(() => goDemo(), 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-[440px] rounded-[12px] border border-line-strong bg-raised/95 p-6 shadow-[0_2px_4px_rgb(0_0_0/0.3),0_24px_64px_rgb(0_0_0/0.5)] backdrop-blur sm:p-10"
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <motion.div key="sent" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex flex-col gap-7">
            <span className="flex size-12 items-center justify-center rounded-[10px] border border-success-line bg-success-tint">
              <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}>
                <Mail className="size-5 text-success" />
              </motion.span>
            </span>
            <div className="flex flex-col gap-2">
              <h1 className="text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">Check your email</h1>
              <p className="text-[15px] leading-[22px] text-ink-3">
                We sent a sign-in link to <span className="text-ink">{email}</span>. It works for 15 minutes on this device.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => goDemo()}
                className="flex h-10 items-center justify-center gap-2 rounded-[6px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-colors hover:bg-accent-hover"
              >
                Open the link (demo) <ArrowRight className="size-4" />
              </button>
              <button
                disabled={resendIn > 0}
                onClick={() => setResendIn(30)}
                className="flex h-10 items-center justify-center rounded-[6px] border border-line-strong bg-pill text-[15px] leading-[18px] text-ink transition-colors hover:border-ink-4 disabled:text-ink-3"
              >
                {resendIn > 0 ? `Resend link in ${resendIn}s` : "Resend link"}
              </button>
              <button onClick={() => setStatus("default")} className="flex items-center justify-center gap-1.5 text-[14px] text-ink-3 transition-colors hover:text-ink">
                <ArrowLeft className="size-3.5" /> Use a different email
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} className="flex flex-col gap-7">
            <Link href="/" aria-label="Poridhi home" className="hidden w-fit lg:block">
              <Image src="/assets/marketing-pages/logo-small.png" alt="Poridhi" width={120} height={20} className="h-5 w-[120px]" priority />
            </Link>
            <div className="flex flex-col gap-2">
              <h1 className="text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">Sign in to launch your lab</h1>
              <p className="text-[15px] leading-[22px] text-ink-3">No password. Pick one way in.</p>
            </div>

            <div className="-mt-2 flex flex-col gap-3 rounded-[8px] border border-accent/40 bg-accent-tint p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-accent-text" />
                <div className="flex flex-col gap-1">
                  <span className="text-[14px] leading-[18px] font-medium text-ink">Just looking around?</span>
                  <span className="text-[13px] leading-[19px] text-ink-2">
                    Use the demo account (<span className="font-mono text-[12px]">{demoAccount.email}</span>) to try every screen with sample data. Nothing is saved.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => goDemo()}
                disabled={entering}
                className="flex h-10 items-center justify-center gap-2 rounded-[6px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70"
              >
                {entering ? <Loader2 className="size-4 animate-spin" /> : null}
                {entering ? "Opening demo…" : "Enter the demo"}
                {!entering && <ArrowRight className="size-4" />}
              </button>
            </div>

            <AnimatePresence>
              {status === "expired" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="-mt-3 overflow-hidden">
                  <div role="alert" className="flex gap-2.5 rounded-[8px] border border-danger/40 bg-danger-tint px-3 py-2.5 text-[13px] leading-[19px] text-ink-2">
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" />
                    That sign-in link has expired. Enter your email and we&apos;ll send a fresh one.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-3">
              {(["google", "github"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => oauth(p)}
                  disabled={status === "oauth"}
                  className="flex h-10 items-center justify-center gap-[10px] rounded-[6px] border border-line-strong bg-pill text-[15px] leading-[18px] text-ink transition-[border-color,background-color,transform] hover:border-ink-4 active:scale-[0.98] disabled:opacity-60"
                >
                  {status === "oauth" && provider === p ? <Loader2 className="size-[18px] animate-spin text-ink-3" /> : p === "google" ? <GoogleIcon /> : <GitHubIcon />}
                  {status === "oauth" && provider === p ? `Opening ${p === "google" ? "Google" : "GitHub"}…` : `Continue with ${p === "google" ? "Google" : "GitHub"}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="h-px grow bg-line-strong" />
              <span className="text-[12px] leading-4 text-ink-3">or use email</span>
              <span className="h-px grow bg-line-strong" />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  className={cn(
                    "group flex h-10 items-center gap-[10px] rounded-[6px] border bg-page px-[14px] transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_4px_rgb(176_179_252/0.12)]",
                    status === "invalid" ? "border-danger/70" : "border-line-strong hover:border-ink-4 focus-within:border-accent/70",
                  )}
                >
                  <Mail className="size-4 text-ink-3 transition-colors group-focus-within:text-accent" />
                  <span className="sr-only">Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "invalid") setStatus("default");
                    }}
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={status === "invalid"}
                    aria-describedby={status === "invalid" ? "email-err" : undefined}
                    className="min-w-0 grow bg-transparent text-[14px] leading-[18px] text-ink placeholder:text-ink-3 focus:outline-none"
                  />
                </label>
                <AnimatePresence>
                  {status === "invalid" && (
                    <motion.span id="email-err" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, x: [0, -4, 4, 0] }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-[12px] leading-4 text-danger">
                      <AlertCircle className="size-3" /> Enter a full email address, like you@example.com.
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <Magnetic strength={0.1} className="w-full">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform] hover:bg-accent-hover btn-sheen active:scale-[0.98] disabled:opacity-70"
                >
                  {status === "sending" && <Loader2 className="size-4 animate-spin" />}
                  {status === "sending" ? "Sending link…" : "Email me a sign-in link"}
                </button>
              </Magnetic>
            </div>

            <p className="text-center text-[12px] leading-[18px] text-ink-3">
              By continuing you agree to the{" "}
              <Link href="/terms" className="underline-offset-2 hover:text-ink hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline-offset-2 hover:text-ink hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="text-ink">
      <path
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
        fill="currentColor"
      />
    </svg>
  );
}
