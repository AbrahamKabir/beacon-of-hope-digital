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

    const [slidesRes, sectionsRes, metricsRes, founderRes] = await Promise.all([
      supabase
        .from("home_hero_slides")
        .select(
          "id, order_index, image_url, image_alt, eyebrow, title, subtitle, cta_label, cta_href",
        )
        .order("order_index", { ascending: true }),
      supabase
        .from("home_sections")
        .select(
          "section_key, eyebrow, title, body, media_url, media_alt, cta_label, cta_href, extra",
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
    ]);

    if (slidesRes.error) throw slidesRes.error;
    if (sectionsRes.error) throw sectionsRes.error;
    if (metricsRes.error) throw metricsRes.error;
    if (founderRes.error) throw founderRes.error;

    const sections: HomeContent["sections"] = {};
    for (const row of sectionsRes.data ?? []) {
      sections[row.section_key] = {
        ...row,
        extra: (row.extra ?? {}) as Json,
      };
    }

    return {
      slides: (slidesRes.data ?? []) as HomeContent["slides"],
      sections,
      metrics: (metricsRes.data ?? []).map((m) => ({
        ...m,
        value: Number(m.value),
      })),
      founder: (founderRes.data ?? null) as HomeContent["founder"],
    };
  });
