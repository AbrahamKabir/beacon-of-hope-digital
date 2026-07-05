import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { NewsPost, Program } from "./content.functions";

/** Draft-inclusive fetchers for /admin/preview/our-work and /admin/preview/news.
 *  Gated by requireSupabaseAuth so only signed-in editors see unpublished rows. */

export type ProgramPreview = Program & { is_published: boolean };
export type NewsPostPreview = NewsPost & { is_published: boolean };

export const getProgramsPreview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProgramPreview[]> => {
    const { data, error } = await context.supabase
      .from("programs")
      .select("*")
      .order("order_index", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => ({
      ...row,
      features: (row.features as Program["features"]) ?? [],
      stats: (row.stats as Program["stats"]) ?? [],
      gallery: (row.gallery as Program["gallery"]) ?? [],
    })) as ProgramPreview[];
  });

export const getProgramBySlugPreview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data, context }): Promise<ProgramPreview | null> => {
    const { data: row, error } = await context.supabase
      .from("programs")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw error;
    if (!row) return null;
    return {
      ...row,
      features: (row.features as Program["features"]) ?? [],
      stats: (row.stats as Program["stats"]) ?? [],
      gallery: (row.gallery as Program["gallery"]) ?? [],
    } as ProgramPreview;
  });

export const getNewsPostsPreview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<(NewsPost & { is_published: boolean })[]> => {
    const { data, error } = await context.supabase
      .from("news_posts")
      .select(
        "id, slug, title, excerpt, body, cover_url, cover_alt, category, published_at, is_published",
      )
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as (NewsPost & { is_published: boolean })[];
  });
