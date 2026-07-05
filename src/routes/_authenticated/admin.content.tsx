import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { FileText, Sparkles, LayoutList, BarChart3, User, Newspaper, ArrowLeft, Home as HomeIcon } from "lucide-react";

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
];

function ContentLayout() {
  return (
    <div>
      <Link
        to="/admin"
        className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to dashboard
      </Link>
      <nav
        aria-label="Content collections"
        className="mt-4 flex flex-wrap gap-2 border-b border-border/60 pb-3"
      >
        {tabs.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            activeOptions={{ exact: t.exact }}
            className="inline-flex items-center gap-2 rounded-full border border-transparent px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground transition hover:border-border hover:text-foreground data-[status=active]:border-primary/40 data-[status=active]:bg-primary/5 data-[status=active]:text-primary"
            activeProps={{ "data-status": "active" }}
          >
            <t.icon className="h-3.5 w-3.5" aria-hidden="true" />
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
