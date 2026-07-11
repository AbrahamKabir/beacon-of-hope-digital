import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AdminStatsRecentContact = {
  id: string;
  name: string;
  subject: string | null;
  status: string;
  created_at: string;
};

export type AdminStatsRecentVolunteer = {
  id: string;
  name: string;
  city: string | null;
  status: string;
  created_at: string;
};

export type AdminStatsRecentNews = {
  id: string;
  title: string;
  slug: string;
  is_published: boolean;
  published_at: string | null;
  updated_at: string;
};

export type AdminStats = {
  role: "super_admin" | "admin" | "editor" | "viewer" | null;
  counts: {
    contactsTotal: number;
    contactsNew: number;
    volunteersTotal: number;
    volunteersNew: number;
    newsPublished: number;
    newsDraft: number;
    mediaCount: number;
    mediaBytes: number;
    heroSlides: number;
    homeSections: number;
    programs: number;
    testimonials: number;
    metrics: number;
    galleryAlbums: number;
    reports: number;
  };
  recent: {
    contacts: AdminStatsRecentContact[];
    volunteers: AdminStatsRecentVolunteer[];
    news: AdminStatsRecentNews[];
  };
  users: {
    activeUsers: number;
    admins: number;
    pendingInvites: number;
  } | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function count(supabase: any, table: string, filter?: (q: any) => any): Promise<number> {
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count: c, error } = await q;
  if (error) return 0;
  return c ?? 0;
}

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminStats> => {
    const { supabase, userId } = context;

    // Determine caller role (highest).
    const { data: rolesRaw } = await supabase.rpc("my_roles");
    const roles = (rolesRaw ?? []) as string[];
    const role = (
      roles.includes("super_admin")
        ? "super_admin"
        : roles.includes("admin")
        ? "admin"
        : roles.includes("editor")
        ? "editor"
        : roles.includes("viewer")
        ? "viewer"
        : null
    ) as AdminStats["role"];

    if (!role) {
      // Not an editor/admin — return empty payload so the UI can render an
      // access notice rather than erroring.
      return {
        role,
        counts: {
          contactsTotal: 0,
          contactsNew: 0,
          volunteersTotal: 0,
          volunteersNew: 0,
          newsPublished: 0,
          newsDraft: 0,
          mediaCount: 0,
          mediaBytes: 0,
          heroSlides: 0,
          homeSections: 0,
          programs: 0,
          testimonials: 0,
          metrics: 0,
          galleryAlbums: 0,
          reports: 0,
        },
        recent: { contacts: [], volunteers: [], news: [] },
        users: null,
      };
    }

    const isAdmin = role === "super_admin" || role === "admin";

    const [
      contactsTotal,
      contactsNew,
      volunteersTotal,
      volunteersNew,
      newsPublished,
      newsDraft,
      mediaCount,
      heroSlides,
      homeSections,
      programs,
      testimonials,
      metrics,
      galleryAlbums,
      reports,
    ] = await Promise.all([
      count(supabase, "contact_submissions"),
      count(supabase, "contact_submissions", (q) => q.eq("status", "new")),
      count(supabase, "volunteer_applications"),
      count(supabase, "volunteer_applications", (q) => q.eq("status", "new")),
      count(supabase, "news_posts", (q) => q.eq("is_published", true)),
      count(supabase, "news_posts", (q) => q.eq("is_published", false)),
      count(supabase, "media_assets"),
      count(supabase, "home_hero_slides"),
      count(supabase, "home_sections"),
      count(supabase, "programs"),
      count(supabase, "testimonials"),
      count(supabase, "impact_metrics"),
      count(supabase, "gallery_albums"),
      count(supabase, "annual_reports"),
    ]);

    // Sum media bytes (single aggregate query; falls back to 0 on error).
    let mediaBytes = 0;
    {
      const { data } = await supabase
        .from("media_assets")
        .select("size_bytes");
      if (Array.isArray(data)) {
        mediaBytes = data.reduce(
          (acc: number, row: { size_bytes: number | null }) =>
            acc + (row.size_bytes ?? 0),
          0,
        );
      }
    }

    const [recentContactsRes, recentVolunteersRes, recentNewsRes] = await Promise.all([
      supabase
        .from("contact_submissions")
        .select("id, name, subject, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("volunteer_applications")
        .select("id, name, city, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("news_posts")
        .select("id, title, slug, is_published, published_at, updated_at")
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

    let users: AdminStats["users"] = null;
    if (isAdmin) {
      try {
        const { data: userRows } = await supabase.rpc("admin_list_users_with_roles");
        const list = (userRows ?? []) as Array<{ roles: string[] | null }>;
        const activeUsers = list.length;
        const admins = list.filter(
          (u) =>
            (u.roles ?? []).includes("admin") ||
            (u.roles ?? []).includes("super_admin"),
        ).length;
        const pending = await count(supabase, "invites", (q) =>
          q.eq("status", "pending"),
        );
        users = { activeUsers, admins, pendingInvites: pending };
      } catch {
        users = { activeUsers: 0, admins: 0, pendingInvites: 0 };
      }
    }

    // Silence unused-var warning for userId — kept for future per-user filters.
    void userId;

    return {
      role,
      counts: {
        contactsTotal,
        contactsNew,
        volunteersTotal,
        volunteersNew,
        newsPublished,
        newsDraft,
        mediaCount,
        mediaBytes,
        heroSlides,
        homeSections,
        programs,
        testimonials,
        metrics,
        galleryAlbums,
        reports,
      },
      recent: {
        contacts: (recentContactsRes.data ?? []) as AdminStatsRecentContact[],
        volunteers: (recentVolunteersRes.data ?? []) as AdminStatsRecentVolunteer[],
        news: (recentNewsRes.data ?? []) as AdminStatsRecentNews[],
      },
      users,
    };
  });
