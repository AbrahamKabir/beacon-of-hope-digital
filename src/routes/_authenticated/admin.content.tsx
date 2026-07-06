import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  FileText,
  Sparkles,
  LayoutList,
  BarChart3,
  User,
  Newspaper,
  ArrowLeft,
  Home as HomeIcon,
  Eye,
  Quote,
  Images,
  Settings,
  Search,
  FileBarChart,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/content")({
  head: () => ({
    meta: [
      { title: "CMS content — Editor" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ContentLayout,
});

const tabs = [
  { to: "/admin/content", label: "Overview", icon: FileText, exact: true },
  { to: "/admin/content/hero", label: "Home hero", icon: Sparkles },
  { to: "/admin/content/sections", label: "Home sections", icon: LayoutList },
  { to: "/admin/content/metrics", label: "Impact metrics", icon: BarChart3 },
  { to: "/admin/content/founder", label: "Founder", icon: User },
  { to: "/admin/content/programs", label: "Programs", icon: HomeIcon },
  { to: "/admin/content/news", label: "News", icon: Newspaper },
  { to: "/admin/content/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/content/gallery", label: "Gallery", icon: Images },
  { to: "/admin/content/reports", label: "Reports", icon: FileBarChart },
  { to: "/admin/content/settings", label: "Site settings", icon: Settings },
  { to: "/admin/content/seo", label: "SEO", icon: Search },
];


function ContentLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to dashboard
        </Link>
        <Link
          to="/admin/preview"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/40 bg-amber-500/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-amber-800 transition hover:bg-amber-500/15"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Draft preview
        </Link>
      </div>
      <nav
        aria-label="Content collections"
        className="mt-4 flex flex-wrap gap-1 border-b border-border/60 pb-3"
      >
        {tabs.map((t) => {
          const active = t.exact ? path === t.to : path.startsWith(t.to);
          return (
            <Link
              key={t.to}
              to={t.to}
              className="relative inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground transition hover:text-foreground data-[active]:text-primary"
              data-active={active || undefined}
            >
              {active && (
                <motion.span
                  layoutId="cms-tab-pill"
                  className="absolute inset-0 rounded-full bg-primary/10 ring-1 ring-primary/30"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  aria-hidden="true"
                />
              )}
              <t.icon className="relative h-3.5 w-3.5" aria-hidden="true" />
              <span className="relative">{t.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
