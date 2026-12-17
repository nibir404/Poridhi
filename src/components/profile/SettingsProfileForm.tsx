"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, Loader2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Button, Toggle } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { profileForm } from "@/data/profile";
import { user } from "@/data/user";
import { cn } from "@/lib/cn";
import { Toast } from "./primitives";

type FormState = typeof profileForm;

/** Inline validation message: slides in with a small shake. */
function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <motion.span
      role="alert"
      initial={{ opacity: 0, height: 0, x: 0 }}
      animate={{ opacity: 1, height: "auto", x: [0, -4, 4, -2, 0] }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="overflow-hidden text-[12px] text-danger"
    >
      {children}
    </motion.span>
  );
}

function GithubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M6 13c-3 1-3-1.5-4.5-2M10 14.5v-2.3c0-.7.1-1.1-.4-1.5 1.9-.2 3.9-1 3.9-4.2a3.3 3.3 0 00-.9-2.3 3 3 0 00-.1-2.3s-.7-.2-2.4.9a8 8 0 00-4.2 0C4.2 1.7 3.5 1.9 3.5 1.9a3 3 0 00-.1 2.3 3.3 3.3 0 00-.9 2.3c0 3.2 2 4 3.9 4.2-.4.4-.4.8-.4 1.5v2.3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7v4M5.5 5v.01M8 11V7m0 1.8c0-1 .8-1.8 1.8-1.8s1.7.8 1.7 1.8V11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const inputCls =
  "h-8 w-full min-w-0 rounded-[4px] border border-line bg-window px-3 text-[13px] leading-4 text-ink placeholder:text-ink-4 transition-[border-color,box-shadow] hover:border-line-strong focus:border-accent focus:shadow-[0_0_0_3px_rgb(176_179_252/0.12)] focus:outline-none";

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[12px] leading-4 font-medium text-ink-2">
      {children}
    </label>
  );
}

function Affix({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="group relative flex items-center">
      <span className="pointer-events-none absolute left-3 flex text-ink-2 group-focus-within:text-accent">{icon}</span>
      {children}
    </div>
  );
}

export function SettingsProfileForm() {
  const [saved, setSaved] = useState<FormState>(profileForm);
  const [form, setForm] = useState<FormState>(profileForm);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const closeToast = useCallback(() => setToast(false), []);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);
  const usernameError = form.username.length > 0 && !/^[a-z0-9_.-]{3,20}$/.test(form.username) ? "3–20 lowercase letters, numbers, . _ -" : "";
  const nameError = form.name.trim() === "" ? "Name can’t be empty" : "";
  const valid = !usernameError && !nameError;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!dirty || !valid || saving) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setSaved(form);
    setSaving(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
    setToast(true);
  };

  const initials = form.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || user.initials;

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <Reveal className="flex flex-col gap-6 rounded-[2px] border border-line bg-card p-5 sm:p-7 md:flex-row md:gap-6">
        <div className="flex shrink-0 items-center gap-4 md:w-[200px] md:flex-col md:items-start md:gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            aria-label="Change photo"
            className="group relative flex size-[72px] items-center justify-center overflow-hidden rounded-[2px] bg-on-accent text-[24px] leading-[28px] font-medium text-accent"
          >
            <AnimatePresence mode="popLayout">
              <motion.span key={initials} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                {initials}
              </motion.span>
            </AnimatePresence>
            <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="size-5 text-ink" strokeWidth={1.8} />
            </span>
          </motion.button>
          <button type="button" className="text-[13px] leading-4 font-medium text-ink-2 transition-colors hover:text-ink">
            Change photo
          </button>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={cn(inputCls, nameError && "border-danger/60")} autoComplete="name" />
              <AnimatePresence initial={false}>{nameError && <FieldError key={nameError}>{nameError}</FieldError>}</AnimatePresence>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Username</Label>
              <Affix icon={<span className="text-[13px] text-ink-4">@</span>}>
                <input id="username" value={form.username} onChange={(e) => set("username", e.target.value.toLowerCase())} className={cn(inputCls, "pl-[26px]", usernameError && "border-danger/60")} autoComplete="username" />
              </Affix>
              <AnimatePresence initial={false}>{usernameError && <FieldError key={usernameError}>{usernameError}</FieldError>}</AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            {editingEmail ? (
              <div className="flex flex-wrap items-center gap-2">
                <input id="email" type="email" autoFocus value={form.email} onChange={(e) => set("email", e.target.value)} className={cn(inputCls, "flex-1 basis-[220px]")} />
                <Button type="button" variant="ghost" onClick={() => setEditingEmail(false)}>
                  Done
                </Button>
              </div>
            ) : (
              <div className="flex h-8 min-w-0 items-center gap-3">
                <span id="email" className="truncate text-[13px] leading-4 text-ink">
                  {form.email}
                </span>
                <button type="button" onClick={() => setEditingEmail(true)} className="shrink-0 text-[13px] leading-4 font-medium text-accent transition-colors hover:text-accent-hover">
                  Change
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="bio">Bio</Label>
              <span className="font-mono text-[11px] text-ink-4">{form.bio.length}/160</span>
            </div>
            <textarea
              id="bio"
              maxLength={160}
              value={form.bio}
              onChange={(e) => set("bio", e.target.value)}
              className={cn(inputCls, "h-20 resize-none py-2 leading-5")}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="github">GitHub</Label>
              <Affix icon={<GithubIcon />}>
                <input id="github" value={form.github} onChange={(e) => set("github", e.target.value)} placeholder="Username" className={cn(inputCls, "pl-[34px]")} />
              </Affix>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="linkedin">LinkedIn</Label>
              <Affix icon={<LinkedinIcon />}>
                <input id="linkedin" value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="Add profile link" className={cn(inputCls, "pl-[34px]")} />
              </Affix>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.08} className="flex items-center gap-4 rounded-[2px] border border-line bg-card px-5 py-5 sm:px-7">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[14px] leading-5 font-medium text-ink">Public profile</span>
          <span className="text-[13px] leading-4 text-ink-3">Show your labs and badges to anyone with the link.</span>
        </div>
        <Toggle checked={form.publicProfile} onChange={(v) => set("publicProfile", v)} label="Public profile" />
      </Reveal>

      <div className="sticky bottom-20 z-10 flex items-center justify-end gap-3 lg:static">
        <AnimatePresence>
          {dirty && (
            <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} className="flex items-center gap-3">
              <span className="hidden text-[12px] text-ink-3 sm:inline">Unsaved changes</span>
              <Button type="button" variant="ghost" onClick={() => setForm(saved)}>
                Discard
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        <Button type="submit" variant="primary" disabled={!justSaved && (!dirty || !valid || saving)} className="min-w-[116px] shadow-lg shadow-black/30 lg:shadow-none">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={saving ? "s" : justSaved ? "d" : "i"} className="flex items-center gap-2" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : justSaved ? <Check className="size-3.5" strokeWidth={2.6} /> : null}
              {saving ? "Saving" : justSaved ? "Saved" : "Save changes"}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>

      <Toast open={toast} onClose={closeToast} duration={3500}>
        Profile saved <span className="text-ink-3">· changes are live</span>
      </Toast>
    </form>
  );
}
