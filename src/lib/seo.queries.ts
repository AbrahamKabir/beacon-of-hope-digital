/**
 * SEO settings query — reads per-route metadata (title, description, OG
 * image, canonical, noindex, JSON-LD) from the CMS with a fallback.
 */
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SeoRow = {
  route_key: string;
  title: string | null;
  title_bn: string | null;
  description: string | null;
  description_bn: string | null;
  og_image_url: string | null;
  canonical: string | null;
  noindex: boolean;
  jsonld: unknown | null;
};

export const seoQueryOptions = (routeKey: string) =>
  queryOptions({
    queryKey: ["seo", routeKey],
    queryFn: async (): Promise<SeoRow | null> => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select(
          "route_key,title,title_bn,description,description_bn,og_image_url,canonical,noindex,jsonld",
        )
        .eq("route_key", routeKey)
        .maybeSingle();
      if (error) throw error;
      return (data as SeoRow) ?? null;
    },
    staleTime: 5 * 60_000,
  });
