import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Sparkles,
  LayoutList,
  BarChart3,
  User,
  Home as HomeIcon,
  Newspaper,
  ArrowRight,
  Eye,
} from "lucide-react";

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
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 0.9, 0.3, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.28em] text-primary/70">Content management</p>
        <h1 id="cms-title" className="mt-2 font-editorial text-4xl leading-tight">
          Shape the story
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Edit the content that renders on the public site. Every image field opens the media library —
          upload once in <Link to="/admin/media" className="underline underline-offset-4">Media</Link>, then reuse anywhere.
        </p>

        <Link
          to="/admin/preview"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-600/40 bg-amber-500/10 px-4 py-2 text-xs uppercase tracking-[0.18em] text-amber-800 transition hover:bg-amber-500/15"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Open draft preview
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </motion.div>

      <motion.ul
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } },
        }}
      >
        {collections.map((c, i) => (
          <motion.li
            key={c.to}
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 340, damping: 28 } },
            }}
          >
            <Link
              to={c.to}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <motion.span
                aria-hidden="true"
                className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-primary/10 blur-2xl"
                initial={{ opacity: 0, scale: 0.6 }}
                whileHover={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              />
              <div className="relative flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary/15">
                  <c.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  0{i + 1}
                </span>
              </div>
              <h2 className="relative mt-5 font-editorial text-xl">{c.label}</h2>
              <p className="relative mt-1 text-sm text-muted-foreground">{c.desc}</p>
              <span className="relative mt-4 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.18em] text-primary opacity-0 transition group-hover:opacity-100">
                Open editor <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
