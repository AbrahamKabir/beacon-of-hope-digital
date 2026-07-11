import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Container } from "@/components/common/Container";
import {
  LayoutDashboard,
  Mail,
  HandHeart,
  Image as ImageIcon,
  ArrowLeft,
  FileText,
  Users,
  FileClock,
  Loader2,
  ShieldOff,
} from "lucide-react";
import { useMyRoles, useIsSuperAdmin, useIsAdmin, useIsEditor } from "@/hooks/use-roles";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Editor dashboard — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const baseNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true, adminOnly: false },
  { to: "/admin/content", label: "Content", icon: FileText, adminOnly: false },
  { to: "/admin/contacts", label: "Contacts", icon: Mail, adminOnly: false },
  { to: "/admin/volunteers", label: "Volunteers", icon: HandHeart, adminOnly: false },
  { to: "/admin/media", label: "Media", icon: ImageIcon, adminOnly: false },
  { to: "/admin/users", label: "Users", icon: Users, adminOnly: true },
  { to: "/admin/audit", label: "Audit", icon: FileClock, adminOnly: true },
] as const;

function AdminLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const rolesQ = useMyRoles();
  const roles = rolesQ.data ?? [];
  const { isSuperAdmin } = useIsSuperAdmin();
  const { isAdmin } = useIsAdmin();
  const { isEditor } = useIsEditor();
  const nav = baseNav.filter((n) => !n.adminOnly || isAdmin);
  const roleLabel = isSuperAdmin
    ? "Super admin"
    : isAdmin
    ? "Admin"
    : isEditor
    ? "Editor"
    : roles[0] ?? "No role";

  return (
    <section className="min-h-[80vh] pb-16 pt-10">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to site
          </Link>
          {!rolesQ.isLoading && (
            <span className="rounded-full border border-border bg-canvas px-3 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
              {roleLabel}
            </span>
          )}
        </div>

        {rolesQ.isLoading ? (
          <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking access…
          </p>
        ) : !isEditor ? (
          <div className="mt-10 rounded-3xl border border-destructive/30 bg-destructive/5 p-6">
            <div className="flex items-center gap-2">
              <ShieldOff className="h-5 w-5 text-destructive" aria-hidden="true" />
              <h1 className="font-editorial text-2xl">Editor access required</h1>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              You're signed in, but your account doesn't have editor or admin permissions yet.
              Ask an existing admin to grant you a role from the Users panel.
            </p>
          </div>
        ) : (
          <>
            <nav
              aria-label="Admin sections"
              className="mt-6 flex flex-wrap gap-1 border-b border-border/60 pb-3"
            >
              {nav.map((n) => {
                const active = "exact" in n && n.exact ? path === n.to : path.startsWith(n.to);
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    className="relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-muted-foreground transition hover:text-foreground data-[active]:text-primary"
                    data-active={active || undefined}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-nav-pill"
                        className="absolute inset-0 rounded-full bg-primary/10 ring-1 ring-primary/30"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}
                    <n.icon className="relative h-3.5 w-3.5" aria-hidden="true" />
                    <span className="relative">{n.label}</span>
                  </Link>
                );
              })}
            </nav>

            <AnimatePresence mode="wait">
              <motion.div
                key={path}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 0.9, 0.3, 1] }}
                className="mt-8"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </Container>
    </section>
  );
}
