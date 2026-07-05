import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, LayoutList, BarChart3, User, Home as HomeIcon, Newspaper } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/content/")({
  component: ContentOverview,
});

const collections = [
  { to: "/admin/content/hero", icon: Sparkles, label: "Home hero slides", desc: "Ken Burns hero carousel." },
  { to: "/admin/content/sections", icon: LayoutList, label: "Home sections", desc: "Proverb, vision, video, spotlight." },
  { to: "/admin/content/metrics", icon: BarChart3, label: "Impact metrics", desc: "Numbers that headline our work." },
  { to: "/admin/content/founder", icon: User, label: "Founder profile", desc: "Portrait, bio and lifespan." },
  { to: "/admin/content/programs", icon: HomeIcon, label: "Programs", desc: "Old-age home, medical, school." },
  { to: "/admin/content/news", icon: Newspaper, label: "News posts", desc: "Announcements & stories." },
];

function ContentOverview() {
  return (
    <section aria-labelledby="cms-title">
      <h1 id="cms-title" className="font-editorial text-3xl">CMS content</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Edit the content that renders on the public site. Image fields open the media library —
        upload once in <Link to="/admin/media" className="underline">Media</Link>, then insert
        anywhere.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="rounded-2xl border border-border/60 bg-canvas p-5 shadow-clay-sm transition hover:-translate-y-0.5 hover:border-primary/40"
          >
            <c.icon className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-editorial text-lg">{c.label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
