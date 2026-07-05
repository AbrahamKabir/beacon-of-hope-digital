import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";
import { timed } from "./perf";

export interface Program {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  body: string | null;
  features: Array<{ title: string; detail?: string }>;
  stats: Array<{ label: string; value: string }>;
  gallery: Array<{ url: string; alt?: string }>;
  order_index: number;
}

export interface PageSection {
  section_key: string;
  eyebrow: string | null;
  title: string | null;
  body: string | null;
  media_url: string | null;
  media_alt: string | null;
  cta_label: string | null;
  cta_href: string | null;
  extra: Json;
  order_index: number;
}

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  category: string | null;
  published_at: string;
}

export interface AnnualReport {
  id: string;
  year: number;
  title: string;
  summary: string | null;
  file_url: string | null;
  highlights: string[];
}

function serverClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        storage: undefined,
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}

export const getPrograms = createServerFn({ method: "GET" }).handler(
  async (): Promise<Program[]> => {
    const supabase = serverClient();
    const { data, error } = await supabase
      .from("programs")
      .select("*")
      .eq("is_published", true)
      .order("order_index", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => ({
      ...row,
      features: (row.features as Program["features"]) ?? [],
      stats: (row.stats as Program["stats"]) ?? [],
      gallery: (row.gallery as Program["gallery"]) ?? [],
    })) as Program[];
  },
);

export const getProgramBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }): Promise<Program | null> => {
    const supabase = serverClient();
    const { data: row, error } = await supabase
      .from("programs")
      .select("*")
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw error;
    if (!row) return null;
    return {
      ...row,
      features: (row.features as Program["features"]) ?? [],
      stats: (row.stats as Program["stats"]) ?? [],
      gallery: (row.gallery as Program["gallery"]) ?? [],
    } as Program;
  });

export const getPageSections = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ page_key: z.string() }).parse(d))
  .handler(async ({ data }): Promise<PageSection[]> => {
    const supabase = serverClient();
    const { data: rows, error } = await supabase
      .from("page_sections")
      .select(
        "section_key, eyebrow, title, body, media_url, media_alt, cta_label, cta_href, extra, order_index",
      )
      .eq("page_key", data.page_key)
      .eq("is_published", true)
      .order("order_index", { ascending: true });
    if (error) throw error;
    return (rows ?? []) as PageSection[];
  });

export const getNewsPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<NewsPost[]> => {
    const supabase = serverClient();
    const { data, error } = await supabase
      .from("news_posts")
      .select(
        "id, slug, title, excerpt, body, cover_url, cover_alt, category, published_at",
      )
      .eq("is_published", true)
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as NewsPost[];
  },
);

export const getAnnualReports = createServerFn({ method: "GET" }).handler(
  async (): Promise<AnnualReport[]> => {
    const supabase = serverClient();
    const { data, error } = await supabase
      .from("annual_reports")
      .select("id, year, title, summary, file_url, highlights")
      .eq("is_published", true)
      .order("year", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({
      ...r,
      highlights: (r.highlights as string[]) ?? [],
    })) as AnnualReport[];
  },
);
