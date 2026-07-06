import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { HomeContent } from "./home-content.functions";
import type { Json } from "@/integrations/supabase/types";

/** Draft-inclusive variant of getHomeContent, gated to signed-in editors.
 *  Powers the /admin/preview surface so editors can review pending changes
 *  in the real homepage layout before publishing. */
export const getHomeContentPreview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<HomeContent> => {
    const { supabase } = context;

    const [slidesRes, sectionsRes, metricsRes, founderRes, testimonialsRes] = await Promise.all([
      supabase
        .from("home_hero_slides")
        .select(
          "id, order_index, image_url, image_alt, eyebrow, title, subtitle, cta_label, cta_href",
        )
        .order("order_index", { ascending: true }),
      supabase
        .from("home_sections")
        .select(
          "section_key, eyebrow, title, body, media_url, media_alt, cta_label, cta_href, extra, visible, sort_order",
        ),
      supabase
        .from("impact_metrics")
        .select("id, order_index, label, value, suffix, description")
        .order("order_index", { ascending: true }),
      supabase
        .from("founder_profile")
        .select(
          "name, role, portrait_url, portrait_alt, short_bio, full_bio, born_on, birthplace",
        )
        .eq("is_active", true)
        .maybeSingle(),
      supabase
        .from("testimonials")
        .select("id, author, role, quote, quote_bn, avatar_url, featured, sort_order")
        .order("sort_order", { ascending: true }),
    ]);

    if (slidesRes.error) throw slidesRes.error;
    if (sectionsRes.error) throw sectionsRes.error;
    if (metricsRes.error) throw metricsRes.error;
    if (founderRes.error) throw founderRes.error;

    const sectionRows = [...(sectionsRes.data ?? [])];
    sectionRows.sort((a, b) => {
      const ao = a.sort_order ?? 999;
      const bo = b.sort_order ?? 999;
      if (ao !== bo) return ao - bo;
      return a.section_key.localeCompare(b.section_key);
    });
    const sections: HomeContent["sections"] = {};
    const sectionOrder: string[] = [];
    for (const row of sectionRows) {
      sections[row.section_key] = { ...row, extra: (row.extra ?? {}) as Json };
      sectionOrder.push(row.section_key);
    }

    return {
      slides: (slidesRes.data ?? []) as HomeContent["slides"],
      sections,
      sectionOrder,
      metrics: (metricsRes.data ?? []).map((m) => ({
        ...m,
        value: Number(m.value),
      })),
      founder: (founderRes.data ?? null) as HomeContent["founder"],
      testimonials: (testimonialsRes.data ?? []) as HomeContent["testimonials"],
    };
  });
