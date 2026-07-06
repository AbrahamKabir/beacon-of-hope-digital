import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";

export interface HeroSlide {
  id: string;
  order_index: number;
  image_url: string;
  image_alt: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  cta_href: string | null;
}

export interface HomeSection {
  section_key: string;
  eyebrow: string | null;
  title: string | null;
  body: string | null;
  media_url: string | null;
  media_alt: string | null;
  cta_label: string | null;
  cta_href: string | null;
  extra: Json;
  visible?: boolean | null;
  sort_order?: number | null;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string | null;
  quote: string;
  quote_bn?: string | null;
  avatar_url: string | null;
  featured: boolean;
  sort_order: number;
}

export interface ImpactMetric {
  id: string;
  order_index: number;
  label: string;
  value: number;
  suffix: string | null;
  description: string | null;
}

export interface FounderProfile {
  name: string;
  role: string | null;
  portrait_url: string | null;
  portrait_alt: string | null;
  short_bio: string | null;
  full_bio: string | null;
  born_on: string | null;
  birthplace: string | null;
}

export interface HomeContent {
  slides: HeroSlide[];
  sections: Record<string, HomeSection>;
  sectionOrder: string[];
  metrics: ImpactMetric[];
  founder: FounderProfile | null;
  testimonials: Testimonial[];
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

export const getHomeContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeContent> => {
    const supabase = serverClient();

    const [slidesRes, sectionsRes, metricsRes, founderRes] = await Promise.all([
      supabase
        .from("home_hero_slides")
        .select(
          "id, order_index, image_url, image_alt, eyebrow, title, subtitle, cta_label, cta_href",
        )
        .eq("is_published", true)
        .order("order_index", { ascending: true }),
      supabase
        .from("home_sections")
        .select(
          "section_key, eyebrow, title, body, media_url, media_alt, cta_label, cta_href, extra",
        )
        .eq("is_published", true),
      supabase
        .from("impact_metrics")
        .select("id, order_index, label, value, suffix, description")
        .eq("is_published", true)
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

    const sections: Record<string, HomeSection> = {};
    for (const row of sectionsRes.data ?? []) {
      sections[row.section_key] = {
        ...row,
        extra: (row.extra ?? {}) as Json,
      };
    }

    return {
      slides: (slidesRes.data ?? []) as HeroSlide[],
      sections,
      metrics: (metricsRes.data ?? []).map((m) => ({
        ...m,
        value: Number(m.value),
      })),
      founder: (founderRes.data ?? null) as FounderProfile | null,
    };
  },
);
