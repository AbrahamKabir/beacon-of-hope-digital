/**
 * SSR-friendly SEO head builder. Reads per-route overrides from
 * `seo_settings` (via `seoQueryOptions`) and merges them with static
 * defaults defined at each route. Returns the shape TanStack's
 * `head()` option expects, so crawlers see the correct tags in the
 * initial HTML response.
 */
import type { QueryClient } from "@tanstack/react-query";
import { seoQueryOptions, type SeoRow } from "./seo.queries";

export async function loadSeo(
  queryClient: QueryClient,
  routeKey: string,
): Promise<SeoRow | null> {
  try {
    return await queryClient.ensureQueryData(seoQueryOptions(routeKey));
  } catch {
    return null;
  }
}

export type SeoDefaults = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
};

export function buildSeoHead(seo: SeoRow | null | undefined, d: SeoDefaults) {
  const title = seo?.title?.trim() || d.title;
  const description = seo?.description?.trim() || d.description;
  const image = seo?.og_image_url || d.image;
  const canonical = seo?.canonical || d.path;

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: canonical },
    { property: "og:type", content: d.type ?? "website" },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (image) {
    meta.push({ property: "og:image", content: image });
    meta.push({ name: "twitter:image", content: image });
  }
  if (seo?.noindex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  const head: {
    meta: typeof meta;
    links: Array<Record<string, string>>;
    scripts?: Array<{ type: string; children: string }>;
  } = {
    meta,
    links: [{ rel: "canonical", href: canonical }],
  };

  if (seo?.jsonld) {
    head.scripts = [
      { type: "application/ld+json", children: JSON.stringify(seo.jsonld) },
    ];
  }
  return head;
}
