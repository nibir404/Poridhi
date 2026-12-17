# Poridhi web — architecture

A deeper companion to the [README](../README.md#architecture). It covers the route map, the screen-state pattern, provider order, theming, data flow and SEO plumbing.

---

## 1. Principles

- **Server first.** Pages and layouts are React Server Components. They export metadata and render a client "view" component only where interaction is needed (`"use client"` lives in `src/components/**`, not in `page.tsx`).
- **One source of truth for look.** Design tokens are CSS variables in `src/app/globals.css`, exposed to Tailwind v4 through `@theme`. Components use token classes, never hex values.
- **Dummy data, real shapes.** Everything renders from typed modules in `src/data`. Swapping in an API later means replacing those imports with fetchers that return the same types.
- **Every state reviewable.** Each screen's designed states (empty, loading, error, passed, failed…) are selected by `?state=`, so reviewers and tests can deep-link to any of them.

---

## 2. Route map

```mermaid
flowchart LR
  root["src/app/layout.tsx<br/>fonts · theme script · metadata · Providers"]

  subgraph MK["(marketing) · layout: SiteNav + SiteFooter · indexable"]
    home["/"]
    lib["/library"]
    aiex["/ai-exam"]
    aiin["/ai-interview"]
    lb["/leaderboard"]
    price["/pricing"]
    ver["/verify"]
    about["/about"]
    faq["/faq"]
    contact["/contact"]
    legal["/terms · /privacy · /refund"]
  end

  subgraph AU["(auth) · layout: full-screen · noindex"]
    signin["/sign-in"]
    start["/start"]
    plan["/start/plan"]
  end

  subgraph AP["app/ · layout: noindex · pages use AppShell"]
    dash["/app"]
    groups["/app/lab-groups"]
    group["/app/lab-groups/[group]"]
    module["/app/lab-groups/[group]/[module]"]
    labd["/app/labs/[lab]"]
    applib["/app/library"]
    streak["/app/streak"]
    alb["/app/leaderboard"]
    notif["/app/notifications"]
    prof["/app/profile · history · achievements"]
    set["/app/settings · billing"]
    help["/app/help · tickets/[id] · sessions"]
  end

  subgraph WS["Workspaces · layouts: noindex · full-screen"]
    lab["/lab/[id]"]
    quiz["/quiz/[id]"]
    exam["/exam/[id] · /exam/[id]/multi"]
    intv["/interview/[id]"]
  end

  subgraph META["Metadata routes"]
    sm["/sitemap.xml"]
    rb["/robots.txt"]
    mf["/manifest.webmanifest"]
    og["/opengraph-image · /twitter-image"]
    ic["/icon.png · /apple-icon.png · /favicon.ico"]
  end

  root --> MK & AU & AP & WS & META
```

| Segment | Layout | Chrome | Indexing |
| --- | --- | --- | --- |
| `(marketing)` | `SiteNav`, `<main id="main">`, `SiteFooter` | Marketing nav with mega menus | index, follow |
| `(auth)` | Centred full-screen column, small logo on mobile | None | noindex |
| `app` | Pass-through layout (robots); pages wrap themselves in `AppShell` | Frame, window, tab navbar, mobile bottom bar | noindex |
| `lab`, `exam`, `interview`, `quiz` | Pass-through layout (robots) | Workspace-specific bars; single panel + segmented control below `lg` | noindex |

---

## 3. Screen states (`?state=`)

```mermaid
sequenceDiagram
  participant U as Reviewer
  participant URL as URL (?state=, ?states=1)
  participant P as page.tsx (server)
  participant V as View (client, in Suspense)
  participant H as useScreenState()
  participant SW as StateSwitcher

  U->>URL: /exam/users-and-groups?state=passed
  URL->>P: request
  P->>V: render inside Suspense
  V->>H: useScreenState("default")
  H-->>V: "passed" (from searchParams)
  V-->>U: renders the passed state
  alt ?states=1 or NEXT_PUBLIC_SHOW_STATES=1
    V->>SW: <StateSwitcher states=[...]>
    SW-->>U: floating "States" list
    U->>SW: pick "failed"
    SW->>URL: router.replace(?state=failed)
  else default
    SW-->>U: hidden
  end
```

- `useScreenState(fallback)` reads `state` from `useSearchParams()`, so any component using it must sit inside `<Suspense>`.
- The switcher is hidden unless `?states=1` is present or `NEXT_PUBLIC_SHOW_STATES=1` is set. The states themselves always work.
- Both live in `src/components/dev/StateSwitcher.tsx`.

---

## 4. Providers

Order matters: theme is outermost so every later layer can read it, and Lenis wraps the content so the Demo tour sits inside the scroll context.

```mermaid
flowchart TD
  html["html lang=en data-theme<br/>inline themeScript runs before paint"] --> body["body · skip link"]
  body --> TP["ThemeProvider<br/>theme, setTheme, toggle · localStorage 'poridhi-theme'"]
  TP --> MC["MotionConfig<br/>reducedMotion='user' · default spring"]
  MC --> TS["ToastProvider<br/>useToast(): animated toasts"]
  TS --> NP["NotificationProvider<br/>useNotifications(): notification centre + /app/notifications"]
  NP --> SS["SmoothScroll<br/>Lenis, skipped on reduced motion"]
  SS --> C["children (route content)"]
  SS --> DG["DemoGuide<br/>only when demo flag is on and inside the product"]
```

| Provider | File | Exposes |
| --- | --- | --- |
| `ThemeProvider` | `components/providers/Theme.tsx` | `useTheme()`, `ThemeToggle`, `themeScript` |
| `MotionConfig` | framer-motion | Global reduced-motion and transition defaults |
| `ToastProvider` | `components/feedback/Toaster.tsx` | `useToast()` with `success`, `info`, `warning`, `error`, `loading` tones |
| `NotificationProvider` | `components/feedback/notifications.tsx` | `useNotifications()` |
| `SmoothScroll` | `components/providers/SmoothScroll.tsx` | Lenis instance (use `data-lenis-prevent` on inner scrollers) |
| `DemoGuide` | `components/demo/DemoGuide.tsx` | Floating Demo tour; state in `components/demo/demo.ts` |

---

## 5. Theming

```mermaid
flowchart LR
  OS["prefers-color-scheme"] --> S["themeScript (head)"]
  LS["localStorage 'poridhi-theme'"] --> S
  S --> A["html data-theme = dark | light"]
  T["ThemeToggle"] --> SP["setTheme()"] --> A
  SP --> LS
  A --> V["CSS variables<br/>--c-frame, --c-ink, --c-accent, …"]
  V --> TW["@theme<br/>--color-frame: var(--c-frame) …"]
  TW --> CL["Tailwind classes<br/>bg-frame, text-ink, bg-accent …"]
```

- Raw values live under `:root` (dark, the default) and `[data-theme="light"]` as `--c-*` variables.
- `@theme` maps them to Tailwind colour tokens (`--color-*`), so `bg-accent` follows the active theme with no `dark:` variants.
- `setTheme()` adds a short `theme-transition` class (skipped on reduced motion) so colours cross-fade instead of snapping.

| Token | Dark | Light | Note |
| --- | --- | --- | --- |
| accent | `#B0B3FC` | `#4F54C9` | Light accent gives white text 6.1:1 |
| accent text | `#B0B3FC` | `#4347B8` | 7.4:1 on white |
| frame | `#080907` | `#ECECE6` | App outer frame |
| ink-3 (muted) | `#9DA193` (6.7:1) | `#575A50` (7:1) | Muted text passes AA in both themes |

Shape rules: app cards 2px radius; buttons and inputs 32px tall, 4px radius; even 1px borders.

---

## 6. Data flow

```mermaid
flowchart LR
  subgraph data["src/data (typed dummy data)"]
    u["user.ts"]
    lg["labgroups.ts"]
    lb["lab.ts"]
    q["quiz.ts"]
    ex["exam.ts"]
    iv["interview.ts"]
    pr["profile.ts · progress.ts"]
    hp["help.ts"]
    mk["marketing*.ts"]
  end

  page["page.tsx (server)<br/>params → getGroup / getModule / getLab / getQuiz"] --> view["View component (client)"]
  data --> page
  data --> view
  view --> st["useScreenState()"]
  view --> fb["useToast() / useNotifications()"]
  page --> meta["generateMetadata → pageMeta()"]
  data --> meta
```

- Dynamic pages resolve their record on the server (`getGroup`, `getModule`, `getLabDetail`, `getLab`, `getQuiz`) and pass it to the view.
- The same lookup feeds `generateMetadata`, so titles and descriptions always match the page.
- The FAQ JSON-LD on `/faq` is built from `faqCategories`, the same data `FaqView` renders.
- Moving to a backend: keep the types, replace the getters with `fetch` calls in server components, and keep client views unchanged.

---

## 7. SEO plumbing

```mermaid
flowchart TD
  env["NEXT_PUBLIC_SITE_URL"] --> seo["src/lib/seo.ts<br/>siteUrl · pageMeta() · privateRobots · marketingRoutes"]
  seo --> rootmeta["layout.tsx metadata<br/>metadataBase, title template, OG, Twitter, robots"]
  seo --> pages["page metadata<br/>title, description, canonical, OG, Twitter"]
  seo --> privl["private layouts<br/>robots noindex"]
  seo --> sitemap["sitemap.ts"]
  seo --> robots["robots.ts"]
  seo --> jsonld["JsonLd<br/>Organization · WebSite · Product · FAQPage"]
  cfg["next.config.ts"] --> hdr["security headers · X-Robots-Tag on private paths"]
```

- `pageMeta({ title, description, path, noindex })` returns title, description, `alternates.canonical`, Open Graph and Twitter fields. The root template adds ` · Poridhi`, so page titles never include the brand themselves.
- Open Graph and Twitter images come from `opengraph-image.tsx` / `twitter-image.tsx` (`next/og`, 1200×630) and are inherited by every route.
- Private routes are excluded three ways: `robots` metadata (segment layout + page), `X-Robots-Tag` header, and `robots.txt` disallow.
- `JsonLd` escapes `<` so data can't break out of the script tag.

---

## 8. Directory responsibilities

| Path | Responsibility | Notes |
| --- | --- | --- |
| `src/components/ui` | Primitives | Shared; changes go through the coordinator |
| `src/components/motion` | Reveal, Stagger, CountUp, Magnetic, Spotlight | Shared |
| `src/components/app` | AppShell, TabNavbar, MachinePill | Shared |
| `src/components/providers` | Theme, SmoothScroll, Providers | Shared |
| `src/components/feedback` | Toasts and notifications | Shared |
| `src/components/dev` | StateSwitcher, useScreenState | Shared |
| `src/components/<area>` | Area screens (marketing, browse, canvas, workspace, exam, interview, quiz, profile, help, streak, leaderboard, home) | Owned per area |
| `src/data/<area>.ts` | Dummy data per area | Typed |
| `src/lib` | `cn`, `seo` | Pure helpers |
