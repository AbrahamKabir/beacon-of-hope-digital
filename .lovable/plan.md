
# PRD Reconciliation — Gap List + Fix Plan

Line-by-line reconciliation of the PRD, Additional Strategic Context, and Database/CMS Requirements against the current code. Each gap cites evidence.

## Gap list (with evidence)

**Gap 1 — Testimonials system missing**
- PRD homepage narrative step 7 + CMS "Testimonials" + "Featured testimonials" homepage config.
- Evidence: no `testimonials` table (tables list has none), no route/section, `rg testimonial` only hits placeholder strings. `src/components/home/` has 6 sections, none for testimonials.

**Gap 2 — Donations / bKash** — SKIPPED per user request.

**Gap 3 — Gallery / Albums missing**
- PRD homepage step 8, CMS "Gallery > Albums / Photos / Videos".
- Evidence: no `galleries`/`albums` table, no `/gallery` route in `src/routes/`, no admin editor.

**Gap 4 — Annual Reports admin CRUD missing**
- CMS lists "Annual Reports"; `annual_reports` table exists but has **no admin editor** (no `admin.content.reports.tsx`). Transparency route exists but reports aren't manageable.
- Evidence: `annual_reports` in table list; `src/routes/_authenticated/admin.content.*` has no reports file.

**Gap 5 — Bangla localization is a stub**
- PRD "Localization: All editable content should support English + Bangla" + language switcher swaps content.
- Evidence: `src/i18n/en.ts` and `bn.ts` are 47 lines each — UI strings only. CMS tables (`programs`, `news_posts`, `home_sections`, `founder_profile`, `page_sections`) have no `*_bn` columns, and `LanguageToggle` cannot swap content because none exists.

**Gap 6 — SEO management (per-page CMS) missing**
- PRD "SEO Management: Meta Title/Description/OG image/Canonical/Index-noindex/JSON-LD per page".
- Evidence: `head()` in route files is hardcoded; no `seo_settings` table; no admin SEO editor. Sitemap exists (`sitemap[.]xml.ts`), robots exists — good, but per-page metadata isn't CMS-driven.

**Gap 7 — Homepage section reorder + visibility toggles missing in admin**
- PRD "Reorder homepage sections / Enable or disable / Featured selections".
- Evidence: `home_sections` table exists but `admin.content.sections.tsx` edits content only; no drag-reorder, no visibility toggle UI, no "featured news/gallery" pickers.

**Gap 8 — Contact info / Navigation / Footer / Social links not CMS-driven**
- PRD "Website: Navigation, Footer, Contact Information, Social Links" editable.
- Evidence: `SiteHeader.tsx`, `SiteFooter.tsx`, `contact.tsx` render hardcoded strings; no `site_settings` table.

**Also missing (bonus/context items, folded into relevant fixes):**
- Content Relationships (news→program, gallery→program, testimonial→program) — enable via foreign keys.
- Motion polish: no site-wide GSAP scroll animations, page transitions, or animated buttons; motion is section-local.
- Reduced-motion respect is inconsistent.
- `prefers-reduced-motion` + off-screen animation pause not audited.

---

## Fix plan (in order)

### Phase A — Data model & migrations (single migration)
1. `testimonials` (id, author, role, quote_en, quote_bn, avatar_url, program_id fk nullable, featured bool, sort_order, published, timestamps) + RLS + GRANTs.
2. `gallery_albums` (id, title_en/bn, slug, cover_url, program_id fk nullable, published, sort_order) and `gallery_items` (id, album_id fk, media_url, kind image|video, caption_en/bn, sort_order).
3. `site_settings` singleton (phones jsonb, emails jsonb, address_en/bn, map_lat, map_lng, socials jsonb, nav jsonb, footer jsonb).
4. `seo_settings` (route_key pk, title_en/bn, description_en/bn, og_image_url, canonical, noindex bool, jsonld jsonb).
5. Add Bangla columns to CMS tables: `programs.title_bn/body_bn/summary_bn`, `news_posts.title_bn/body_bn/excerpt_bn`, `home_sections.*_bn`, `founder_profile.*_bn`, `page_sections.*_bn`, `impact_metrics.label_bn`, `home_hero_slides.*_bn`.
6. Add `home_sections.visible boolean default true` and `home_sections.sort_order int` (if not present) — enables reorder/toggle.
7. Content relationships: `news_posts.program_id` fk, `gallery_albums.program_id` already above.
8. All new tables: GRANT SELECT to anon for published rows via policies; full CRUD to authenticated via `is_content_editor(auth.uid())`.

### Phase B — Admin editors (reuse existing motion + Zod + PublishConfirm pattern)
- `admin.content.testimonials.tsx` (list + form, avatar via MediaPicker, program link dropdown, featured toggle).
- `admin.content.gallery.tsx` + nested albums/items editor.
- `admin.content.reports.tsx` (upload PDF via media bucket, year, title, cover, published).
- `admin.content.settings.tsx` (site_settings form: contact, socials, nav labels, footer).
- `admin.content.seo.tsx` (per-route SEO editor keyed by route path).
- Extend `admin.content.sections.tsx` with dnd-kit drag-reorder and visibility switch per section.
- Add Bangla text fields to Programs/News/Hero/Sections/Founder editors as parallel inputs with a subtle EN/BN tab per field group.
- All wrapped in `RoleGate allow={["admin","editor"]}` (existing).

### Phase C — Public-site consumption + localization
- New routes: `/gallery`, `/gallery/$slug`, add `/testimonials` section on home + about surfaces where PRD calls for them.
- Homepage renders `home_sections` respecting `visible` + `sort_order`; add Testimonials + Gallery + News teasers matching narrative order in PRD.
- `LanguageProvider` extended: hook `useLocalized(row, field)` returning `row[field+"_bn"] || row[field]` when locale=bn. Wire into all CMS-consuming components (programs, news, hero, founder, sections, testimonials, gallery, footer, contact).
- SiteHeader/Footer/Contact read from `site_settings` (queryOptions cached).
- Route `head()` functions call a shared `resolveSeo(routeKey, fallback)` reading `seo_settings` via loader; JSON-LD injected via `scripts` when present.

### Phase D — Motion, UX polish, and perf feel
- Add `motion/react` global page transition wrapper in `__root.tsx` (`AnimatePresence` on `useRouterState`), 180ms fade+rise, disabled under `prefers-reduced-motion`.
- Install `gsap` + `@gsap/react` (already an approved pattern). Create `src/lib/scroll-reveal.ts` — a `useScrollReveal` hook using `ScrollTrigger` for section entrances (fade+translate, once-per-scroll, paused off-screen).
- Global `Button` variants gain hover micro-interactions: gradient sheen, subtle scale/press, and focus ring compliant with WCAG.
- Add `View Transitions` fallback CSS + smooth-scroll on hash links.
- Skeletons for all CMS-driven lists; suspense boundaries on route loaders.
- Route-level code splitting audit; add `<link rel="preload">` for hero LCP image via per-route `head().links`.
- Mobile: bottom-sheet nav polish, larger tap targets (min 44px), safe-area padding.
- Respect `prefers-reduced-motion` in KenBurnsHero, section reveals, page transitions, and PreviewBar.

### Phase E — Tests + perf budget
- Extend `e2e/test_cms_public_sync.py`: testimonials, gallery, site_settings, reports flows.
- Add `e2e/test_localization.py`: publish `title_bn`, toggle language, assert Bangla renders.
- Add `e2e/test_home_reorder.py`: reorder sections + hide one, verify homepage reflects.
- Extend `e2e/test_perf_budget.py` with `/gallery`, `/testimonials`, `/transparency`.
- Run through `e2e/run_all.py` at the end.

### Technical notes
- Every new public-schema table ships with the mandatory GRANT block per project rules.
- No touching auto-generated files (`types.ts`, `client.ts`, `routeTree.gen.ts`).
- Bangla columns are additive; existing English reads unchanged.
- Gallery/testimonials/reports/settings/seo editors reuse: `useZodDraft`, `CmsForm`, `PublishConfirm`, `StatusBadge`, `RoleGate`, `PreviewBar`.
- GSAP + dnd-kit added via `bun add`.
- Reduced-motion checks via `window.matchMedia("(prefers-reduced-motion: reduce)")` in a shared hook.
- Estimated migration count: 1 large migration + 1 seed migration for `seo_settings` defaults.

### Order of execution
A (migration) → B (admin editors, in parallel batches) → C (public + i18n wiring) → D (motion/UX polish) → E (tests + verify perf budget).

Ready to build once you approve.
