/**
 * `useSeoOverride(routeKey)` — read per-route SEO overrides from the CMS
 * and return a small shape ready to plug into route heads or client-side
 * document updates.
 *
 * Because TanStack `head()` is static (per-match) and cannot subscribe to
 * React state, we surface overrides through a client-side effect: the hook
 * mutates `document.title`, description, canonical, and og tags after
 * hydration when a `seo_settings` row exists. This preserves the SSR
 * defaults (title from `head()`) while letting editors override any page.
 */
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { seoQueryOptions } from "@/lib/seo.queries";
import { useTranslation } from "@/i18n/LanguageProvider";

function setMeta(selector: string, attr: "content" | "href", value: string) {
  const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (el) {
    el.setAttribute(attr, value);
    return;
  }
  // Create if missing.
  if (selector.startsWith("link")) {
    const link = document.createElement("link");
    const rel = /rel="([^"]+)"/.exec(selector)?.[1];
    if (rel) link.setAttribute("rel", rel);
    link.setAttribute(attr, value);
    document.head.appendChild(link);
  } else {
    const meta = document.createElement("meta");
    const name = /name="([^"]+)"/.exec(selector)?.[1];
    const prop = /property="([^"]+)"/.exec(selector)?.[1];
    if (name) meta.setAttribute("name", name);
    if (prop) meta.setAttribute("property", prop);
    meta.setAttribute(attr, value);
    document.head.appendChild(meta);
  }
}

export function useSeoOverride(routeKey: string) {
  const { locale } = useTranslation();
  const { data } = useQuery(seoQueryOptions(routeKey));

  useEffect(() => {
    if (!data || typeof document === "undefined") return;

    const title = (locale === "bn" ? data.title_bn : data.title) || data.title;
    const description =
      (locale === "bn" ? data.description_bn : data.description) || data.description;

    if (title) document.title = title;
    if (description) {
      setMeta('meta[name="description"]', "content", description);
      setMeta('meta[property="og:description"]', "content", description);
    }
    if (title) setMeta('meta[property="og:title"]', "content", title);
    if (data.og_image_url) setMeta('meta[property="og:image"]', "content", data.og_image_url);
    if (data.canonical) setMeta('link[rel="canonical"]', "href", data.canonical);
    if (data.noindex) setMeta('meta[name="robots"]', "content", "noindex, nofollow");
  }, [data, locale]);

  return data ?? null;
}
