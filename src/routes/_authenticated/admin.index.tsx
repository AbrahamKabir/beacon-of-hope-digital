import { createFileRoute, Link } from "@tanstack/react-router";
import { Container } from "@/components/common/Container";
import { LayoutDashboard, FileText, Users, Newspaper, Mail, HandHeart, Image as ImageIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Editor dashboard — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = Route.useRouteContext();

  const tiles = [
    { icon: Mail, label: "Contact submissions", to: "/admin/contacts", desc: "Review inquiries, update status, add notes." },
    { icon: HandHeart, label: "Volunteer applications", to: "/admin/volunteers", desc: "Track applicants and interview status." },
    { icon: ImageIcon, label: "Media library", to: "/admin/media", desc: "Upload and organize images for CMS pages." },
    { icon: Newspaper, label: "News posts", to: "/news", desc: "Publish and update announcements." },
    { icon: FileText, label: "Programs", to: "/our-work", desc: "Manage the three-wing program content." },
    { icon: Users, label: "Team", to: "/our-story", desc: "Update the founder and team story." },
  ];

  return (
    <section className="min-h-[80vh] py-16">
      <Container>
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            Editor dashboard
          </p>
        </div>
        <h1 className="mt-3 font-editorial text-4xl leading-tight text-balance">
          Welcome back{user?.email ? `, ${user.email}` : ""}.
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground text-pretty">
          This is the protected editorial area. Sections below link to the content
          surfaces you can manage.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((t) => (
            <Link
              key={t.label}
              to={t.to}
              className="group rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm transition hover:-translate-y-0.5 hover:shadow-editorial"
            >
              <t.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="mt-4 font-editorial text-xl">{t.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
