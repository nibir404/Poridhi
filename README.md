# Poridhi — web

> **Break it. Fix it. Then you own it.**
> Hands-on labs on real machines.

Poridhi is a learning platform where every lab runs on a real Linux machine. Learners work through **lab groups → milestones → modules → labs**, prove what they learned with **AI exams** (checks read the machine) and **AI interviews** (system design on a whiteboard), take **MCQ quizzes**, keep a **streak**, climb the **leaderboard** and get help from the **Puku AI editor**. Every lab guide is free to read; the Hands-on plan (৳25,000 / year) adds the real VM, exams, interviews, certificates and TA support.

This folder is the frontend: a Next.js 15 App Router app built 1:1 from the Paper file **"Poridhi Website 2.0"**. It runs entirely on dummy data in `src/data`, so every screen and every designed state can be reviewed without a backend.

---

## Contents

- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Demo access](#demo-access)
- [Routes](#routes)
- [Tech stack](#tech-stack)
- [Design system](#design-system)
- [Motion](#motion)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Accessibility](#accessibility)
- [SEO](#seo)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Licences](#licences)

---

## Screenshots

> Placeholder: add images to `docs/screenshots/` and link them here.

| Marketing home | Dashboard | Lab workspace |
| --- | --- | --- |
| _`docs/screenshots/home.png`_ | _`docs/screenshots/app.png`_ | _`docs/screenshots/lab.png`_ |

| AI exam | AI interview | Light theme |
| --- | --- | --- |
| _`docs/screenshots/exam.png`_ | _`docs/screenshots/interview.png`_ | _`docs/screenshots/light.png`_ |

---

## Quick start

Requires Node.js 20+.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build                # production build (type-checks and lints)
npm run start -- -p 3100     # serve the production build
```

Optional environment variables (`.env.local`):

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata, sitemap, robots, Open Graph and JSON-LD (no trailing slash) | `https://poridhi.io` |
| `NEXT_PUBLIC_SHOW_STATES` | `1` shows the floating States switcher on every screen | unset |

---

## Demo access

There is no real authentication. The demo is front-end only and nothing leaves the browser.

1. Open **`/sign-in`** and press **Enter the demo**. This sets a local flag and opens the dashboard as the sample learner (`demo@poridhi.io`).
2. Inside the product, a floating **Demo tour** lists every journey in order (dashboard → lab groups → module canvas → lab → quiz → AI exam → AI interview → streak → leaderboard → profile → help), ticks off what you have visited and links straight to each one. Leave the demo from the tour.
3. **Screen states.** Every designed state of a screen is reachable through the URL:
   - `?state=<name>` shows one state, for example `/exam/users-and-groups?state=passed` or `/lab/introduction-to-jq?state=ready`.
   - `?states=1` shows the floating **States** switcher, which lists every state of that screen. It is hidden by default so normal visitors never see it.

---

## Routes

Route groups live in `src/app`. Parentheses are Next.js route groups (no URL segment).

### Marketing — `src/app/(marketing)` · indexable

| Route | Page |
| --- | --- |
| `/` | Home |
| `/library` | Lab library (search with `?q=`) |
| `/ai-exam` | AI exam |
| `/ai-interview` | AI interview |
| `/leaderboard` | Public leaderboard |
| `/pricing` | Pricing and plan comparison |
| `/verify` | Certificate verification |
| `/about` | About |
| `/faq` | FAQ |
| `/contact` | Contact and support |
| `/terms`, `/privacy`, `/refund` | Legal |

### Auth and onboarding — `src/app/(auth)` · noindex

| Route | Page |
| --- | --- |
| `/sign-in` | Email link sign-in, demo entry |
| `/start` | Where are you starting? (goal and level) |
| `/start/plan` | Plan and pay |

### App — `src/app/app` · noindex

| Route | Page |
| --- | --- |
| `/app` | Dashboard |
| `/app/lab-groups` | Lab groups |
| `/app/lab-groups/[group]` | Lab group: milestones and modules |
| `/app/lab-groups/[group]/[module]` | Module canvas |
| `/app/labs/[lab]` | Lab details |
| `/app/library` | Library inside the app |
| `/app/streak` | Streak |
| `/app/leaderboard` | Leaderboard |
| `/app/notifications` | Notifications |
| `/app/profile`, `/app/profile/history`, `/app/profile/achievements` | Profile |
| `/app/settings`, `/app/settings/billing` | Settings, plan and billing |
| `/app/help`, `/app/help/tickets/[id]`, `/app/help/sessions` | Help, tickets, TA sessions |

### Workspaces — full-screen · noindex

| Route | Page |
| --- | --- |
| `/lab/[id]` | Lab workspace (guide, Puku editor, terminal) |
| `/quiz/[id]` | MCQ quiz |
| `/exam/[id]`, `/exam/[id]/multi` | AI exam (single and multi-step) |
| `/interview/[id]` | AI interview (whiteboard) |

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React Server Components), React 19, TypeScript |
| Styling | Tailwind CSS v4; design tokens as CSS variables in `src/app/globals.css` (`@theme`) |
| Motion | framer-motion (micro-interactions, layout animations), GSAP + ScrollTrigger (scroll scenes), Lenis (smooth scroll) |
| 3D | three.js via `@react-three/fiber` and `drei`, lazy-loaded where it adds value |
| Icons | `lucide-react` |
| Fonts | Inter, Inter Tight (`next/font/google`), TX-02 (mono, bundled) |
| Data | Typed dummy data in `src/data` |
| Lint | ESLint 9 with `eslint-config-next` |

---

## Design system

Dark-first, with a light theme. Brand accent **`#B0B3FC`**, frame **`#080907`**.

**Tokens** (use the Tailwind classes, not hex):

| Group | Tokens |
| --- | --- |
| Surfaces | `bg-frame` `#080907` · `bg-window` `#0F100E` · `bg-card` `#171815` · `bg-raised` `#1C1D1A` · `bg-pill` `#22231F` · `bg-terminal` `#0B0C0A` · `bg-page` `#151614` |
| Lines | `border-line` · `border-line-soft` · `border-line-strong` |
| Text | `text-ink` · `text-ink-2` · `text-ink-3` · `text-ink-4` |
| Accent | `bg-accent`, `text-on-accent`, `bg-accent-tint` |
| Status | `text-success` / `warning` / `danger` and their `-tint` backgrounds |
| Fonts | `font-sans` (Inter), `font-display` (Inter Tight), `font-mono` (TX-02) |

**Shape rules (app):** cards have a **2px** radius; buttons and inputs are **32px** tall with a **4px** radius. Cards use an even 1px border, never a thick coloured left stripe. Marketing pages follow the Paper export exactly.

**Themes:** tokens are CSS variables keyed on `<html data-theme="dark|light">`. An inline head script applies the saved theme (or the OS preference) before first paint, so there is no flash. The toggle lives in every top bar and the choice is saved per browser.

**WCAG:** both themes target AA. Muted text (`ink-3`) is `#9DA193` in dark (6.7:1) and `#575A50` in light (7:1); the light accent `#4F54C9` gives white text 6.1:1; input borders have their own ≥ 3:1 token.

---

## Motion

Lots of micro-interactions, all calm:

- **Scroll:** `Reveal` and `Stagger` on sections; GSAP ScrollTrigger for pinned and scrubbed marketing scenes; parallax on backdrops; Lenis smooth scrolling site-wide.
- **Micro:** button tap scale, sliding pills for segmented controls and nav (`layoutId`), hover lift and spotlight on interactive cards, `CountUp` stats, progress bars that animate in, checkmarks that draw, animated toasts, shimmering skeletons, typing terminal lines.
- **3D:** only where it earns its place, loaded with `next/dynamic` (`ssr: false`), paused offscreen, DPR capped at 1.5, PNG fallback.
- **Reduced motion:** `MotionConfig reducedMotion="user"` globally; the theme transition and smooth scroll are skipped when the OS asks for reduced motion.

---

## Project structure

```
web/
├── BUILD_GUIDE.md              rules for contributors (read first)
├── docs/ARCHITECTURE.md        deeper architecture notes and diagrams
├── next.config.ts              headers, image formats
├── public/assets/              images and backdrops (downloaded, never hotlinked)
└── src/
    ├── app/
    │   ├── layout.tsx          root: fonts, theme script, metadata, <Providers>
    │   ├── (marketing)/        public site + its layout (nav, footer)
    │   ├── (auth)/             sign-in and onboarding (noindex)
    │   ├── app/                signed-in product (noindex)
    │   ├── lab/ exam/ interview/ quiz/   full-screen workspaces (noindex)
    │   ├── icon.png apple-icon.png favicon.ico manifest.ts
    │   ├── opengraph-image.tsx twitter-image.tsx
    │   ├── sitemap.ts robots.ts
    │   ├── error.tsx not-found.tsx globals.css
    ├── components/
    │   ├── ui/                 Button, Card, Input, Segmented, Tabs, Progress, …
    │   ├── motion/             Reveal, Stagger, CountUp, Magnetic, Spotlight
    │   ├── app/                AppShell (frame, window, tab navbar, mobile bar)
    │   ├── providers/          Theme, SmoothScroll (Lenis), Providers
    │   ├── feedback/           toasts and notification centre
    │   ├── demo/               demo flag and Demo tour
    │   ├── dev/                StateSwitcher + useScreenState (?state=)
    │   ├── seo/                JsonLd
    │   └── <area>/             marketing, browse, canvas, workspace, exam, interview, quiz, …
    ├── data/                   typed dummy data per area
    └── lib/                    cn, seo helpers
```

---

## Architecture

More detail, including the route map, the `?state=` pattern, provider order and theming tokens, is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### 1. High level

```mermaid
flowchart LR
  B["Browser"] --> N["Next.js App Router<br/>src/app/layout.tsx"]

  subgraph Routes["Route groups"]
    M["(marketing)<br/>public site"]
    A["(auth)<br/>sign-in, onboarding"]
    P["app/<br/>signed-in product"]
    W["lab / exam / interview / quiz<br/>workspaces"]
  end

  N --> M & A & P & W

  subgraph Kit["Shared kit"]
    UI["ui"]
    MO["motion"]
    SH["AppShell"]
    subgraph Prov["Providers"]
      TH["Theme"]
      LE["Lenis"]
      TO["Toasts + notifications"]
      DE["Demo tour"]
    end
  end

  M & A & P & W --> Kit
  Kit --> D[("src/data<br/>dummy data")]
  M & A & P & W --> D
```

### 2. User journey

```mermaid
flowchart TD
  S["/sign-in<br/>Enter the demo"] --> H["/app<br/>Dashboard"]
  H --> G["/app/lab-groups/[group]<br/>Lab group"]
  G --> C["/app/lab-groups/[group]/[module]<br/>Module canvas"]
  C --> L["/lab/[id]<br/>Lab on a real machine"]
  C --> Q["/quiz/[id]<br/>MCQ quiz"]
  C --> E["/exam/[id]<br/>AI exam"]
  C --> I["/interview/[id]<br/>AI interview"]
  L --> R["Results<br/>checks, score, coins"]
  Q --> R
  E --> R
  I --> R
  R --> SK["/app/streak · /app/leaderboard"]
  R --> PR["/app/profile<br/>history, achievements, certificates"]
  SK --> H
  PR --> H
```

### 3. Providers

```mermaid
flowchart TD
  RL["RootLayout<br/>html lang=en, data-theme, theme head script"] --> TP["ThemeProvider"]
  TP --> MC["MotionConfig<br/>reducedMotion=user"]
  MC --> TS["ToastProvider"]
  TS --> NP["NotificationProvider"]
  NP --> SS["SmoothScroll (Lenis)"]
  SS --> PG["Route content"]
  SS --> DG["DemoGuide"]
```

---

## Accessibility

- Semantic landmarks, one `<h1>` per page, skip link to `#main`, visible `:focus-visible` rings.
- Icon-only buttons have `aria-label`s; decorative images use empty `alt`.
- Both themes meet WCAG 2.1 AA contrast for text and UI components.
- Fully keyboard operable menus, dialogs, tabs and the States switcher; `Escape` closes overlays.
- `prefers-reduced-motion` and `prefers-color-scheme` are respected.
- Responsive from 320px to 1920px with no horizontal page scroll; workspaces switch to a single panel with a Task · Editor · Terminal control on small screens.

---

## SEO

- **Metadata:** root `metadataBase` (from `NEXT_PUBLIC_SITE_URL`), title template `%s · Poridhi`, description, keywords, Open Graph, Twitter cards, robots and canonical URLs. Each route sets its own title, description and canonical through `pageMeta()` in `src/lib/seo.ts`.
- **Private routes** (`/app`, `/lab`, `/exam`, `/interview`, `/quiz`, `/sign-in`, `/start`) are `noindex, nofollow` through segment layouts, page metadata and an `X-Robots-Tag` header.
- **Files:** `sitemap.ts` (marketing routes only), `robots.ts`, `manifest.ts`, `icon.png`, `apple-icon.png`, `favicon.ico`, and generated `opengraph-image` / `twitter-image` (1200×630).
- **Structured data:** `Organization` and `WebSite` with `SearchAction` (`/library?q=`) on the home page, `Product` / `Offer` (৳25,000 BDT a year) on `/pricing`, `FAQPage` on `/faq` built from the same FAQ data the page renders.
- **Headers:** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`; `poweredByHeader: false`; images served as AVIF/WebP.
- **Before launch:** replace the placeholder `sameAs` social profiles in `src/app/(marketing)/page.tsx`.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type-check only |

---

## Deployment

Built for **Vercel**:

1. Import the repository and set the project root to `web/`.
2. Set `NEXT_PUBLIC_SITE_URL` to the production origin, for example `https://poridhi.io`. Preview deployments can leave it unset or point it at the preview URL.
3. Deploy. Framework preset: Next.js; build command `npm run build`; output handled by Vercel.

Any Node host works too: `npm run build && npm run start`.

---

## Contributing

Read [`BUILD_GUIDE.md`](BUILD_GUIDE.md) before writing code. It covers the Paper source of truth, tokens, shared files you must not edit, the `?state=` convention, assets, responsive breakpoints, motion and the quality bar (`npm run build` must pass with no type errors).

---

## Licences

The **TX-02** monospace font (`src/app/TX-02-Variable.ttf`) is bundled for the prototype only. Check its licence before shipping to production, or swap it for a licensed or open-source mono font. Inter and Inter Tight are served under the SIL Open Font License via `next/font/google`.
