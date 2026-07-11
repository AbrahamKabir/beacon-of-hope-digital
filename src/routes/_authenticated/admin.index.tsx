import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  LayoutDashboard,
  Mail,
  HandHeart,
  Newspaper,
  Image as ImageIcon,
  FileText,
  Users,
  ShieldCheck,
  Sparkles,
  ClipboardList,
  BarChart3,
  MailPlus,
} from "lucide-react";
import { adminStatsQueryOptions } from "@/lib/admin-stats.queries";
import { StatCard } from "@/components/admin/StatCard";
import { RecentList } from "@/components/admin/RecentList";
import { useIsAdmin } from "@/hooks/use-roles";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Editor dashboard — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminStatsQueryOptions),
  component: AdminDashboard,
});

function formatBytes(n: number): string {
  if (!n) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
  return `${(n / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function AdminDashboard() {
  const { user } = Route.useRouteContext();
  const { isAdmin } = useIsAdmin();
  const { data } = useSuspenseQuery(adminStatsQueryOptions);
  const reduced = useReducedMotion();

  const { counts, recent, users, role } = data;
  const roleLabel =
    role === "super_admin"
      ? "Super admin"
      : role === "admin"
      ? "Admin"
      : role === "editor"
      ? "Editor"
      : role === "viewer"
      ? "Viewer"
      : "No role";

  return (
    <div>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
              {roleLabel} dashboard
            </p>
          </div>
          <h1 className="mt-3 font-editorial text-4xl leading-tight text-balance">
            Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
            Snapshot of what's coming in and what's ready to publish across the site.
          </p>
        </div>
      </motion.div>

      {/* Primary stats — inbox */}
      <section className="mt-8">
        <h2 className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Inbox
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Mail}
            label="New contacts"
            value={counts.contactsNew}
            hint={`${counts.contactsTotal} total`}
            to="/admin/contacts"
            emphasis={counts.contactsNew > 0}
            delay={0}
          />
          <StatCard
            icon={HandHeart}
            label="New volunteers"
            value={counts.volunteersNew}
            hint={`${counts.volunteersTotal} total`}
            to="/admin/volunteers"
            emphasis={counts.volunteersNew > 0}
            delay={0.04}
          />
          <StatCard
            icon={Newspaper}
            label="Published news"
            value={counts.newsPublished}
            hint={`${counts.newsDraft} drafts`}
            to="/admin/content/news"
            delay={0.08}
          />
          <StatCard
            icon={ImageIcon}
            label="Media files"
            value={counts.mediaCount}
            hint={formatBytes(counts.mediaBytes)}
            to="/admin/media"
            delay={0.12}
          />
        </div>
      </section>

      {/* Recent activity */}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <RecentList
          title="Recent contacts"
          icon={Mail}
          viewAllTo="/admin/contacts"
          emptyLabel="No contact submissions yet."
          items={recent.contacts.map((c) => ({
            id: c.id,
            title: c.name || "(no name)",
            subtitle: c.subject ?? undefined,
            badge: c.status,
            timestamp: c.created_at,
            to: "/admin/contacts",
          }))}
        />
        <RecentList
          title="Recent volunteers"
          icon={HandHeart}
          viewAllTo="/admin/volunteers"
          emptyLabel="No volunteer applications yet."
          items={recent.volunteers.map((v) => ({
            id: v.id,
            title: v.name || "(no name)",
            subtitle: v.city ?? undefined,
            badge: v.status,
            timestamp: v.created_at,
            to: "/admin/volunteers",
          }))}
        />
      </section>

      <section className="mt-4">
        <RecentList
          title="Recently edited news"
          icon={Newspaper}
          viewAllTo="/admin/content/news"
          emptyLabel="No news posts yet."
          items={recent.news.map((n) => ({
            id: n.id,
            title: n.title,
            subtitle: n.slug,
            badge: n.is_published ? "published" : "draft",
            timestamp: n.updated_at,
            to: "/admin/content/news",
          }))}
        />
      </section>

      {/* Content overview */}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Content overview
          </h2>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Sparkles} label="Hero slides" value={counts.heroSlides} to="/admin/content/hero" delay={0} />
          <StatCard icon={FileText} label="Home sections" value={counts.homeSections} to="/admin/content/sections" delay={0.03} />
          <StatCard icon={ClipboardList} label="Programs" value={counts.programs} to="/admin/content/programs" delay={0.06} />
          <StatCard icon={FileText} label="Testimonials" value={counts.testimonials} to="/admin/content/testimonials" delay={0.09} />
          <StatCard icon={BarChart3} label="Impact metrics" value={counts.metrics} to="/admin/content/metrics" delay={0.12} />
          <StatCard icon={ImageIcon} label="Gallery albums" value={counts.galleryAlbums} to="/admin/content/gallery" delay={0.15} />
          <StatCard icon={FileText} label="Annual reports" value={counts.reports} to="/admin/content/reports" delay={0.18} />
          <StatCard icon={FileText} label="News drafts" value={counts.newsDraft} to="/admin/content/news" delay={0.21} />
        </div>
      </section>

      {/* Admin-only: users & invites */}
      {isAdmin && users ? (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Team & access
            </h2>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <StatCard icon={Users} label="Active users" value={users.activeUsers} to="/admin/users" delay={0} />
            <StatCard icon={ShieldCheck} label="Admins" value={users.admins} to="/admin/users" delay={0.04} />
            <StatCard
              icon={MailPlus}
              label="Pending invites"
              value={users.pendingInvites}
              to="/admin/users"
              emphasis={users.pendingInvites > 0}
              delay={0.08}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}

// Export Suspense boundary just in case ensureQueryData is not primed on client nav
void Suspense;
