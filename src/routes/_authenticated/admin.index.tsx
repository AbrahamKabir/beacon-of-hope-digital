import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutDashboard, FileText, Users, Newspaper, Mail, HandHeart, Image as ImageIcon, ShieldCheck, FileClock } from "lucide-react";
import { useIsAdmin } from "@/hooks/use-roles";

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
  const { isAdmin } = useIsAdmin();

  const tiles = [
    { icon: FileText, label: "CMS content", to: "/admin/content", desc: "Edit hero, sections, metrics, founder, programs, news." },
    { icon: Mail, label: "Contact submissions", to: "/admin/contacts", desc: "Review inquiries, update status, add notes." },
    { icon: HandHeart, label: "Volunteer applications", to: "/admin/volunteers", desc: "Track applicants and interview status." },
    { icon: ImageIcon, label: "Media library", to: "/admin/media", desc: "Upload and organize images for CMS pages." },
    { icon: Newspaper, label: "News posts", to: "/admin/content/news", desc: "Publish and update announcements." },
    { icon: Users, label: "Founder", to: "/admin/content/founder", desc: "Update the founder profile and bio." },
    ...(isAdmin
      ? [
          { icon: ShieldCheck, label: "User roles", to: "/admin/users" as const, desc: "Invite users and assign admin, editor, or viewer roles." },
          { icon: FileClock, label: "Audit log", to: "/admin/audit" as const, desc: "Review recent role changes and sign-in events." },
        ]
      : []),
  ];

  return (
    <div>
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
        This is the protected editorial area. Choose a section to manage submissions,
        media, or public content.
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
    </div>
  );
}
