# Poridhi web — build guide (read before writing code)

Source of truth: Paper file **"Poridhi Website 2.0"**, fileId `01M7J04K639N5NYFWX9RHNFQV0`.
Copy each artboard 1:1 (spacing, sizes, colours, copy, icons). Use `mcp__Paper__export_jsx` with `styles: "tailwind"` on the artboard or a section to get exact values, `mcp__Paper__get_screenshot` to compare, `mcp__Paper__get_computed_styles` for exact numbers.

## Stack
Next.js 15 App Router + TypeScript, Tailwind v4 (tokens in `src/app/globals.css` `@theme`), framer-motion, GSAP (+ScrollTrigger, already registered), Lenis (global, in `components/providers/SmoothScroll.tsx`), three.js via `@react-three/fiber` + `drei`, `lucide-react` icons (Paper icons are lucide shapes; if an icon doesn't exist, inline the SVG from the export).

## Tokens (use classes, not hex)
frame `bg-frame` #080907 · window `bg-window` #0F100E · card `bg-card` #171815 · raised `bg-raised` #1C1D1A · pill `bg-pill` #22231F · terminal `bg-terminal` #0B0C0A · marketing page `bg-page` #151614
lines `border-line` #24261F, `border-line-soft` #1C1E19, `border-line-strong` #34362E
ink `text-ink` / `text-ink-2` / `text-ink-3` / `text-ink-4`
accent `bg-accent` + `text-on-accent`; tints `bg-accent-tint`, `bg-success-tint`, `bg-warning-tint`, `bg-danger-tint`; `text-success|warning|danger`
fonts `font-sans` (Inter), `font-display` (Inter Tight), `font-mono` (TX-02). If Paper uses "Matter", use `font-display`.
App rules: cards 2px radius, buttons and inputs 32px tall with 4px radius. Marketing pages: follow the export exactly (they may differ).

## Shared code — do NOT edit these files (ask the coordinator instead)
- `src/components/ui/index.tsx` — Button, Card, CardHeader, Tag, Mono, Eyebrow, Input, Textarea, Field, Segmented (sliding pill), UnderlineTabs, Progress, Segments, Avatar, Toggle, Checkbox, Divider, IconTile
- `src/components/motion/index.tsx` — Reveal, Stagger/StaggerItem, CountUp, Magnetic, Spotlight
- `src/components/app/AppShell.tsx` — AppShell (frame + window + TabNavbar + mobile bottom bar), TabNavbar, MachinePill
- `src/components/dev/StateSwitcher.tsx` — StateSwitcher + useScreenState (?state=)
- `src/data/user.ts`
Put area-specific components in `src/components/<area>/` and data in `src/data/<area>.ts`.

## States
Each route shows every designed state of its Paper artboards through `?state=` and a `<StateSwitcher states=[...] />` (floating "States" button). Example: `/exam/users-and-groups?state=passed`. Components using `useScreenState` must be inside `<Suspense>`.

## Assets
Exports reference `https://app.paper.design/file-assets/...` URLs. Download each into `public/assets/<area>/` with curl and use `next/image` (or CSS background for decorative). Never hotlink. Backdrop PNGs already in `public/assets/`.

## Responsive (320px → 1920px)
Design is 1440 wide. Mobile-first Tailwind: base = 320–639, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536, `3xl` 1920. Stack columns below `lg`, horizontal scroll (`no-scrollbar`) for tab rows and chip rows, tables become row cards on mobile. No horizontal page scroll at 320. Workspace screens (lab/exam/interview) switch to a single panel with a bottom segmented control (Task · Editor · Terminal) below `lg`.

## Motion (lots of micro-interactions, but calm)
- Scroll: `Reveal`/`Stagger` on sections; GSAP ScrollTrigger for pinned/scrubbed hero/product sections on marketing; parallax on backdrops.
- Micro: Button tap scale (built in), Segmented/nav sliding pills (layoutId), hover lift on interactive cards (`Card interactive` / `Spotlight`), `CountUp` for stats, progress bars animate in, checkmarks draw, toasts slide in, skeletons shimmer, number tickers, typing terminal lines.
- three.js only where it adds value (marketing hero/backdrop), lazy-loaded with `next/dynamic` `{ ssr: false }`, paused offscreen, DPR capped at 1.5, fallback to the PNG backdrop on reduced motion / low-power.
- Respect `prefers-reduced-motion` (MotionConfig is already set to "user").

## Quality bar
`npm run build` must pass with no type errors. Server components by default; `"use client"` only where needed. Use `next/image` with sizes. Semantic HTML, focus-visible states, aria labels on icon buttons.
