# Phase 1 Plan — Foundation & Global Shell

Goal: establish the production-grade skeleton of the Abdul Ali Shebashram digital platform. No backend, no page content yet — only the architecture, design system, global navigation, footer, routing, and reusable primitives that every later phase will build on.

This phase deliberately excludes: hero carousel, program pages, donation UI, news, admin dashboard, database, CMS wiring. Those come in Phases 2–6 (outlined at the bottom for context, not built now).

---

## 1. Scope of Phase 1

**In scope**
- Design tokens (colors, typography, shadows, radii, motion) matching PRD v9 (Sage `#7E9982`, Warm Paper `#F9F8F4`, Alabaster `#F0EFEB`, Deep Forest `#2C3D30`, Terracotta `#D8B4A0`).
- Font loading via `<link>` in `__root.tsx` head: Fraunces (editorial serif), Karla (sans body), Noto Serif Bengali, Hind Siliguri.
- Clay-morphic shadow utilities + reduced-motion-aware animation primitives.
- Route tree for every top-level page (as empty scaffolds with real `<head>` metadata).
- Floating glassmorphic navigation bar with scroll-condense behavior, "Our Work" mega-menu, EN/BN language toggle, persistent Donate CTA.
- Sitewide footer (trust info, quick links, contact block, social, registration line).
- i18n scaffolding (EN/BN dictionaries + `useTranslation` hook, persisted preference).
- Logo asset wiring via Lovable Assets (uploaded PNGs as CDN pointers, not baked into repo).
- Accessibility baseline: single `<main>`, skip-link, focus-visible ring token, semantic landmarks, prefers-reduced-motion utility.
- SEO baseline: per-route `head()` with title/description/OG on every route file; JSON-LD Organization schema on root.

**Out of scope (later phases)**
- Any real page content beyond placeholder hero/heading per route.
- Ken Burns carousel, GSAP ScrollTrigger scenes, video facade.
- Forms, donation flow, admin dashboard.
- Prisma / Supabase / RLS / bKash.

---

## 2. Route Tree

Flat file-based routes under `src/routes/`, matching PRD nav:

```text
__root.tsx              global shell (nav + footer + <Outlet/>)
index.tsx               Home
our-story.tsx           Our Story
our-work.tsx            Our Work (layout, renders <Outlet/>)
our-work.index.tsx      Our Work overview
our-work.old-age-home.tsx
our-work.medical-center.tsx
our-work.school.tsx
volunteer.tsx
news.tsx                (index list — detail route added in Phase 3)
transparency.tsx
contact.tsx
donate.tsx
```

Each route file ships its own `head()` with unique title, description, og:title, og:description. No route sets `og:image` in Phase 1 (hosting fills it in until real cover art exists).

---

## 3. Design System (`src/styles.css`)

- Replace default shadcn tokens with the PRD palette using `oklch()` equivalents, wired via `@theme inline` so `bg-primary`, `text-foreground`, etc., map to the sage/paper/forest/terracotta system.
- Add custom tokens: `--shadow-clay`, `--shadow-clay-inset`, `--shadow-clay-sm`, `--radius` (soft, ~1rem).
- Add font-family CSS vars (`--font-editorial`, `--font-sans-body`, `--font-bangla-heading`, `--font-bangla-body`) and register them under `@theme` as `--font-editorial` etc. so `font-editorial` utility works.
- Add `@custom-variant reduce-motion (@media (prefers-reduced-motion: reduce))`.
- Add `@utility shadow-clay`, `@utility shadow-clay-inset`, `@utility surface-paper`, `@utility surface-alabaster`.
- Dark mode: intentionally deferred — the brand is warm/light editorial. Keep `.dark` tokens present but tuned so nothing breaks; no toggle in UI.

Fonts loaded via `<link>` in `__root.tsx` head (never `@import` remote URLs per Tailwind v4 rules).

---

## 4. Components (Phase 1 primitives)

Under `src/components/`:

- `layout/SiteHeader.tsx` — floating pill nav, backdrop-blur, condenses on scroll (CSS + IntersectionObserver, no GSAP yet; GSAP added in Phase 2 when hero animates). Contains logo (from Lovable Assets), primary links, Our Work dropdown (Radix `NavigationMenu` — accessibility for free), language toggle, Donate button (terracotta).
- `layout/SiteFooter.tsx` — trust name, address, phone, WhatsApp, email, quick links, social, registration line, copyright. Placeholder map slot (embed added Phase 4).
- `layout/MobileNav.tsx` — Radix `Sheet`-based drawer for `<md` viewports.
- `layout/LanguageToggle.tsx` — EN/BN switch, writes to `localStorage` + context.
- `layout/SkipLink.tsx` — accessibility skip-to-main.
- `brand/Logo.tsx` — wraps the uploaded circular logo asset with proper alt.
- `common/Container.tsx` — max-width + responsive padding wrapper.
- `common/SectionHeading.tsx` — editorial heading pattern (eyebrow + serif title + optional sublede) reused across pages.
- `common/CtaButton.tsx` — variants: `primary` (sage), `donate` (terracotta), `ghost`, `clay`.

All components consume design tokens; zero hardcoded hex or `text-white`/`bg-black`.

---

## 5. i18n Scaffolding

Minimal, no library: `src/i18n/`:
- `en.ts`, `bn.ts` — flat key/value dictionaries seeded with nav + footer strings.
- `LanguageProvider.tsx` — React context, persists to `localStorage`, applies `lang` + `dir` on `<html>` (server-rendered via `__root.tsx` head/shell).
- `useTranslation()` hook — `t("nav.ourStory")`.
- Bengali strings use Noto Serif Bengali / Hind Siliguri via a `lang="bn"` wrapper that swaps font-family.

Future phases add page-body dictionaries; foundation is set now so no component ships hardcoded copy.

---

## 6. Assets

- Upload the two provided logos + founder image via `lovable-assets create` from `/mnt/user-uploads/…` → JSON pointer files in `src/assets/`.
- Component imports the `.asset.json` → `img.url`. This is the pattern every later image (from GitHub uploads, then CMS) will follow, so swapping to CMS-served URLs is a one-line change per component.

---

## 7. Accessibility Baseline (WCAG 2.2 AA)

- Single `<main id="main">` in root layout wrapping `<Outlet/>`.
- Skip link visible on focus.
- Focus-visible ring uses `--ring` token, 2px offset, sage color.
- Nav dropdown uses Radix (keyboard + ARIA handled).
- Language toggle: proper `aria-pressed` / `aria-label`.
- Donate button: real `<Link>` with visible label, min tap size 44×44 on mobile.
- Reduced-motion: every animation utility gated behind the `reduce-motion` variant.

---

## 8. SEO Baseline

- `__root.tsx` head: default site title template, description, twitter card, JSON-LD `Organization` (name, url, logo, address, sameAs socials).
- Each leaf route defines its own `head()` — no reuse of home metadata.
- Sitemap + robots deferred to Phase 5 (needs real routes + published URL).

---

## 9. Technical Details

- Stack stays TanStack Start + Tailwind v4 + shadcn (already in template).
- No new heavy deps in Phase 1. GSAP + Swiper are added in Phase 2 alongside the hero.
- Font loading: preconnect + stylesheet `<link>` in root head, `font-display: swap` via Google Fonts URL.
- Directory conventions:
  - `src/components/layout/` — shell chrome
  - `src/components/common/` — reusable primitives
  - `src/components/brand/` — logo, wordmark
  - `src/i18n/` — dictionaries + provider
  - `src/assets/` — CDN pointer JSONs only
- Every route file: `createFileRoute(...)` + `head()` + component that renders a `<Container>` with a `SectionHeading` placeholder ("Coming in Phase X"). Home shows a temporary hero heading + Donate CTA so the shell isn't empty; real hero built Phase 2.

---

## 10. Deliverable & Acceptance for Phase 1

When Phase 1 is done you should be able to:
1. Load `/` and see the floating sage-toned nav, terracotta Donate CTA, warm paper background, editorial serif headings, and the full footer.
2. Navigate to every top-level route and see a themed placeholder with correct `<title>`.
3. Toggle EN/BN and see nav + footer strings swap fonts and content.
4. Tab through the page: skip link appears, focus rings are visible, dropdown opens with keyboard, mobile drawer opens with Escape/close button.
5. Lighthouse a11y ≥ 95 on `/` (no real images/animations yet to drag it down).

---

## Phase Roadmap (context — not built in this phase)

- **Phase 2** — Home page storytelling: Ken Burns hero (Swiper + GSAP), Proverb ScrollTrigger, Future Vision, Facebook video facade, impact metrics, founder spotlight.
- **Phase 3** — Program pages (Old Age Home, Medical Center, School), Our Story, Transparency, News list + detail (mocked).
- **Phase 4** — Volunteer + Contact forms, Donation UI (bKash + bank transfer) with mock success states, map embed.
- **Phase 5** — Lovable Cloud backend: Prisma-equivalent schema on Supabase, RLS, forms wired, CMS-driven content, media library, SEO sitemap/robots.
- **Phase 6** — Admin dashboard (RBAC: Super Admin / Admin / School Staff), audit log, bKash live integration, analytics.

I'll pause after Phase 1 for your review before starting Phase 2.
