import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { Container } from "@/components/common/Container";
import { LayoutDashboard, Mail, HandHeart, Image as ImageIcon, ArrowLeft, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Editor dashboard — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/content", label: "Content", icon: FileText },
  { to: "/admin/contacts", label: "Contacts", icon: Mail },
  { to: "/admin/volunteers", label: "Volunteers", icon: HandHeart },
  { to: "/admin/media", label: "Media", icon: ImageIcon },
];

function AdminLayout() {
  return (
    <section className="min-h-[80vh] pb-16 pt-10">
      <Container>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to site
        </Link>
        <nav
          aria-label="Admin sections"
          className="mt-6 flex flex-wrap gap-2 border-b border-border/60 pb-3"
        >
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact }}
              className="inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-1.5 text-sm text-muted-foreground transition hover:border-border hover:text-foreground data-[status=active]:border-primary/40 data-[status=active]:bg-primary/5 data-[status=active]:text-primary"
              activeProps={{ "data-status": "active" }}
            >
              <n.icon className="h-3.5 w-3.5" aria-hidden="true" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8">
          <Outlet />
        </div>
      </Container>
    </section>
  );
}
