
## Goal

Turn the CMS into an invite-only system with a seeded super admin, a proper invite → set-password flow, RLS enforcement, and subtle motion feedback throughout admin actions.

## 1. Roles: add `super_admin`

Migration:
- `ALTER TYPE public.app_role ADD VALUE 'super_admin' BEFORE 'admin'` (and `'pending'` at the end for default lowest-privilege).
- Update `bootstrap_first_admin` trigger → do nothing (disable auto-admin on signup; we seed manually).
- Update `has_role` callers: treat `super_admin` as strictly greater than `admin`. Add helper `is_at_least_admin(uid)` = `has_role(uid,'super_admin') OR has_role(uid,'admin')`. Rewrite `admin_assign_role` / `admin_revoke_role` / `admin_list_users_with_roles` to accept super_admin callers and forbid non-super_admins from granting/revoking `super_admin`. Protect against removing the last super_admin (mirror current last-admin guard).
- Seed super admin: in the same migration, `INSERT INTO public.user_roles(user_id, role) SELECT id, 'super_admin' FROM auth.users WHERE email='arko47681@gmail.com' ON CONFLICT DO NOTHING`. If the user doesn't exist yet, add a one-shot trigger on `auth.users` INSERT that promotes that specific email to super_admin, then no-ops.

Note: We keep roles in the existing `public.user_roles` table (already the correct pattern per security rules) — not on profiles. The request says "add role column to profiles"; profile-column roles are a known privilege-escalation antipattern, so I'll keep the roles table and expose the highest role via a `profiles.primary_role` generated/derived view if useful — flag for confirmation.

## 2. Kill public signup

- `src/routes/auth.tsx`: remove `signup` mode entirely — drop the mode toggle button and any "Create account" link. Keep `signin` + `forgot`. Failed login keeps the current generic error.
- `supabase--configure_auth` with `disable_signup: true` so the API itself rejects signups even if someone hits it directly.
- Remove any nav/footer links pointing to `?mode=signup`.

## 3. Invites table + flow

New migration:
```
CREATE TABLE public.invites (
  id uuid pk default gen_random_uuid(),
  email citext not null unique,
  role app_role not null default 'editor',
  status text not null default 'pending', -- pending|accepted|revoked|expired
  invited_by uuid references auth.users,
  token uuid not null default gen_random_uuid(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_at, updated_at
);
```
GRANTs for authenticated + service_role. RLS: only super_admin/admin can select/insert/update; anon has no access (token verification happens server-side).

Server functions (`src/lib/invites.functions.ts`, `requireSupabaseAuth`):
- `createInvite({email, role})` — assertAdmin, insert row, call `supabaseAdmin.auth.admin.inviteUserByEmail(email, { redirectTo: `${origin}/accept-invite?token=<token>` })`.
- `listInvites()` — admin only.
- `revokeInvite(id)` — admin only.
- Public server route `/api/public/invites/verify` (POST) — takes `{ token, email }`, returns whether it's valid + not expired + not accepted. Uses `supabaseAdmin` after signature/token checks.
- Public server route `/api/public/invites/accept` (POST) — takes `{ token, email, password }`, verifies invite, calls `supabaseAdmin.auth.admin.updateUserById` to set password, marks invite `accepted`, assigns role via `admin_assign_role` executed as service role bypass helper (new SECURITY DEFINER RPC `accept_invite_assign_role(_user, _role)` that requires a valid unaccepted invite exists).

Update `bootstrap_first_admin` → no auto-role. Default new users have zero roles (equivalent to "pending" — RLS denies everything).

## 4. Set-password page

New route `src/routes/accept-invite.tsx` (public):
- Reads `?token=…` and email from Supabase recovery-style hash if present.
- Calls verify endpoint; shows email (read-only), password + confirm fields.
- On submit: calls accept endpoint, then `supabase.auth.signInWithPassword`, redirects to `/admin`.
- On invalid/expired token: friendly error + link to `/auth`.

## 5. RLS review

Audit each existing CMS table policy to ensure it uses `is_at_least_admin(auth.uid())` or `is_content_editor(auth.uid())` — not just "authenticated". Public reads (published content) remain via existing `TO anon` SELECT policies. Users with no role get zero write access and zero admin-read access. Document in security-memory.

## 6. Admin users UI

`src/routes/_authenticated/admin.users.tsx`:
- Rename "Send invite" flow to hit `createInvite` server fn.
- Add "Pending invites" section (list, resend, revoke) driven by `listInvites`.
- Add `super_admin` chip alongside admin/editor/viewer; only super_admins see the super_admin toggle.
- Guard entire route with `super_admin OR admin` (super_admin required for granting admin/super_admin).

## 7. Animated feedback (Framer Motion, 150–300ms)

- Wrap toast usage with a small helper `notify.success/error/info` that fires sonner with `duration: 2500` and a checkmark icon; sonner already slide+fades.
- Add `<AnimatedNumber value={n} />` in `src/components/common/AnimatedNumber.tsx` using `motion` + `useMotionValue`/`animate` for count-up on stat/counter changes. Apply in admin dashboard cards (`admin.index.tsx`) and any user/invite counts.
- Micro-checkmark: reusable `<SuccessCheck />` (motion path draw) shown inline for 800ms after mutations in the invite form and role toggle buttons.
- Confirm existing `PageTransition` respects `prefers-reduced-motion`; extend the new components to short-circuit animation when reduced motion is on.

## 8. 21st MCP for design inspiration

21st is now available as a local MCP server (per desktop context). During implementation, I'll use `mcp_21st_win_3da295--search` for CMS dashboard / invite modal / stat card references and adapt patterns (not copy) into the existing clay/editorial design system.

## Files touched (technical)

- Migrations: enum extension, invites table + RLS, updated RPCs, super_admin seed.
- New: `src/routes/accept-invite.tsx`, `src/lib/invites.functions.ts`, `src/routes/api/public/invites.verify.ts`, `src/routes/api/public/invites.accept.ts`, `src/components/common/AnimatedNumber.tsx`, `src/components/common/SuccessCheck.tsx`, `src/lib/notify.ts`.
- Edited: `src/routes/auth.tsx` (drop signup), `src/routes/_authenticated/admin.users.tsx` (invites + super_admin), `src/routes/_authenticated/admin.index.tsx` (animated counters), `src/hooks/use-roles.ts` (add super_admin), `src/components/admin/RoleGate.tsx` (accept super_admin).

## Open question

Roles-in-profiles vs. dedicated `user_roles` table: the request says add a role enum to `profiles`, but Lovable's security guidance forbids this (privilege escalation vector). I'll keep the existing `user_roles` table as the source of truth and optionally expose a read-only `profiles.primary_role` view. Confirm this is acceptable, or say "put it on profiles anyway" and I'll add it with restrictive RLS.
