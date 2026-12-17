"use client";

import { motion } from "framer-motion";
import { Link2, Pencil } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui";
import { user } from "@/data/user";
import { cn } from "@/lib/cn";
import { Toast } from "./primitives";

const TABS = [
  { href: "/app/profile", label: "Overview" },
  { href: "/app/profile/history", label: "Lab history" },
  { href: "/app/profile/achievements", label: "Achievements" },
];

export function ProfileHeader() {
  const path = usePathname();
  const [copied, setCopied] = useState(false);
  const close = useCallback(() => setCopied(false), []);

  const share = async () => {
    try {
      await navigator.clipboard?.writeText(`${window.location.origin}/u/${user.handle}`);
    } catch {
      /* clipboard blocked — still confirm */
    }
    setCopied(true);
  };

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="flex flex-wrap items-center gap-4">
        <motion.span
          whileHover={{ rotate: -4, scale: 1.04 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          className="flex size-12 shrink-0 items-center justify-center rounded-[2px] bg-on-accent text-[16px] leading-[22px] font-medium text-accent sm:size-14 sm:text-[18px]"
        >
          {user.initials}
        </motion.span>
        <div className="flex min-w-0 flex-1 basis-[200px] flex-col gap-1">
          <h1 className="text-[20px] leading-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[22px] sm:leading-[28px]">{user.name}</h1>
          <p className="text-[13px] leading-4 text-ink-3">
            @{user.handle} · Joined {user.joined} · {user.streak} day streak · {user.hoursHandsOn}h hands-on
          </p>
        </div>
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <Button href="/app/settings" className="flex-1 font-normal sm:flex-none">
            <Pencil className="size-3.5 sm:hidden" strokeWidth={1.8} />
            Edit profile
          </Button>
          <Button onClick={share} className="flex-1 font-normal sm:flex-none">
            <Link2 className="size-3.5 sm:hidden" strokeWidth={1.8} />
            Share profile
          </Button>
        </div>
      </motion.div>

      <nav aria-label="Profile sections" className="no-scrollbar mt-6 flex gap-1 overflow-x-auto border-b border-line-soft pb-3">
        {TABS.map((t) => {
          const on = path === t.href;
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={cn("relative flex h-8 shrink-0 items-center rounded-[4px] px-3 text-[13px] leading-4 transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
              {on && <motion.span layoutId="profile-tab" className="absolute inset-0 rounded-[4px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{t.label}</span>
            </Link>
          );
        })}
      </nav>

      <Toast open={copied} onClose={close} duration={3000}>
        Profile link copied <span className="text-ink-3">· poridhi.io/u/{user.handle}</span>
      </Toast>
    </>
  );
}
