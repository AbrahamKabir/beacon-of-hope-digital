## What's actually going on

An admin panel already exists under `/admin` with routes for Content (Hero, Sections, Metrics, Founder, Programs, News, Testimonials, Gallery, Reports, SEO, Settings), Contacts, Volunteers, Media, Users, and Audit — all with real CRUD. You're not seeing it because two things are broken/thin:

1. **`super_admin` is locked out.** `src/routes/_authenticated/admin.tsx` computes `isAdmin = roles.includes("admin")` and `isEditor = isAdmin || roles.includes("editor")`. Neither includes `super_admin`, so when you (the seeded super admin) sign in you hit the "Editor access required" wall and never see the panel. Same bug in `admin.index.tsx` for the admin-only tiles, and in a few other places that hand-roll the role check instead of using `useIsAdmin` / `useIsSuperAdmin`.
2. **The Overview page has no stats.** It's just a grid of navigation tiles. There is no "dashboard" surface with counts, recent activity, or KPIs — which is what you mean by "no admin panel with stats".

Also: post-login, an already-signed-in visit to `/auth` sends users to `/` (line 80) while a fresh sign-in sends them to `/admin` (line 152). Signed-in editors should land on `/admin` in both cases, and the site header should show an "Admin" link when signed in so the panel is discoverable.

## Plan

### 1. Fix the role gate everywhere (blocking bug)

- `src/routes/_authenticated/admin.tsx`: replace the inline `roles.includes("admin")` / `includes("editor")` with the existing `useIsSuperAdmin`, `useIsAdmin`, `useIsEditor` hooks so `super_admin` counts as admin+editor. Nav filter uses `isAdmin` (which now includes super_admin). Role chip shows "Super admin" / "Admin" / "Editor" / "Viewer".
- `src/routes/_authenticated/admin.index.tsx`: use `useIsAdmin` for the admin-only tiles.
- Audit `RoleGate.tsx` and any other spot that does raw `.includes("admin")` — same fix.

### 2. Build a real Overview dashboard (`admin.index.tsx`)

Replace the plain tile grid with a stats dashboard. Layout:

```text
┌─ Welcome, {email} ────────────── [role chip] ┐
│                                              │
│ ┌ Stat ┐ ┌ Stat ┐ ┌ Stat ┐ ┌ Stat ┐          │  animated count-up
│ │ New  │ │ Pend │ │ Pub  │ │ Media│          │  using existing
│ │ msgs │ │ vols │ │ news │ │ files│          │  AnimatedNumber
│ └──────┘ └──────┘ └──────┘ └──────┘          │
│                                              │
│ ┌─ Recent contacts ─┐ ┌─ Recent volunteers ┐ │  last 5 rows,
│ │ • name — status   │ │ • name — status    │ │  linking to their
│ └───────────────────┘ └────────────────────┘ │  admin pages
│                                              │
│ ┌─ Content overview ────────────────────────┐│  counts per CMS
│ │ Hero slides · Sections · Programs · News ││  table + "Edit"
│ │ · Testimonials · Metrics · Gallery       ││
│ └──────────────────────────────────────────┘│
│                                              │
│ ┌─ Users & invites (admin only) ────────────┐│
│ │ Active users · Pending invites · Admins  ││
│ └──────────────────────────────────────────┘│
└──────────────────────────────────────────────┘
```

Stats to show (all via one new server fn `getAdminStats` in `src/lib/admin-stats.functions.ts`, `.middleware([requireSupabaseAuth])`, asserts `is_at_least_admin` or `is_content_editor`):

- Contact submissions: total, new (status='new'), last 5 with name/subject/status
- Volunteer applications: total, pending, last 5
- News posts: total published, total draft, last 5
- Media assets: total count, total bytes
- Programs / Testimonials / Hero slides / Sections / Metrics: counts
- Users & invites (admin+): active user count, pending invite count, admins count

Wired via TanStack Query (`ensureQueryData` in loader, `useSuspenseQuery` in component). Counts use `<AnimatedNumber />` (already built). Recent-rows lists animate in with Framer Motion stagger (150–250ms). Cards use the existing clay design tokens — no new palette.

### 3. Make the panel discoverable

- `src/routes/auth.tsx` line 80: when already signed in, redirect editors/admins to `/admin` (fall back to `/` only for signed-in users with no role).
- `src/components/layout/SiteHeader.tsx`: when signed in AND `isEditor`, show an "Admin" link in the header (desktop + mobile nav). Signed-out users see nothing new.
- Add a "Sign out" affordance next to the Admin link that follows the sign-out hygiene pattern (cancel queries → clear cache → `supabase.auth.signOut()` → navigate to `/auth` replace).

### 4. Small polish

- Overview cards use `motion` fade+rise on mount (respecting `prefers-reduced-motion`).
- Empty states ("No contacts yet") for each recent-rows list.
- Loading skeleton for stat cards during Suspense fallback.

## Files touched

**New**
- `src/lib/admin-stats.functions.ts` — single `getAdminStats` server fn returning `{ counts, recent, users }`
- `src/lib/admin-stats.queries.ts` — `adminStatsQueryOptions`
- `src/components/admin/StatCard.tsx` — icon + label + `<AnimatedNumber />` + optional delta
- `src/components/admin/RecentList.tsx` — reusable recent-rows list with stagger

**Edited**
- `src/routes/_authenticated/admin.tsx` — use `useIsSuperAdmin`/`useIsAdmin`/`useIsEditor`; fix role chip
- `src/routes/_authenticated/admin.index.tsx` — full dashboard rewrite (stats + recent + content overview + users block)
- `src/routes/auth.tsx` — already-signed-in redirect goes to `/admin` for editors
- `src/components/layout/SiteHeader.tsx` + `MobileNav.tsx` — Admin link + Sign out when signed in
- `src/components/admin/RoleGate.tsx` — accept `super_admin` in checks (verify only)

## Out of scope (say the word and I'll add)

- Charts (line/bar for submissions over time). The stats block is numeric first; I'll add Recharts if you want visual trends.
- Bulk actions on contacts/volunteers from the overview.
- Per-role restricted overview (editors currently see everything except the Users & invites block).
