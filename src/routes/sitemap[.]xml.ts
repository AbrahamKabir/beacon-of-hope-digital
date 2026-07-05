import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// TODO: replace with your project URL once a project name or custom domain is set.
const BASE_URL = "";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/our-story", changefreq: "monthly", priority: "0.8" },
          { path: "/our-work", changefreq: "monthly", priority: "0.9" },
          { path: "/news", changefreq: "weekly", priority: "0.8" },
          { path: "/transparency", changefreq: "yearly", priority: "0.6" },
          { path: "/volunteer", changefreq: "monthly", priority: "0.7" },
          { path: "/donate", changefreq: "monthly", priority: "0.7" },
          { path: "/contact", changefreq: "yearly", priority: "0.6" },
        ];

        try {
          const url = process.env.SUPABASE_URL;
          const key = process.env.SUPABASE_PUBLISHABLE_KEY;
          if (url && key) {
            const supabase = createClient<Database>(url, key, {
              auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
            });
            const [{ data: programs }, { data: news }] = await Promise.all([
              supabase
                .from("programs")
                .select("slug, updated_at")
                .eq("is_published", true),
              supabase
                .from("news_posts")
                .select("slug, updated_at, published_at")
                .eq("is_published", true),
            ]);
            for (const p of programs ?? []) {
              entries.push({
                path: `/our-work/${p.slug}`,
                lastmod: p.updated_at?.slice(0, 10),
                changefreq: "monthly",
                priority: "0.7",
              });
            }
            for (const n of news ?? []) {
              entries.push({
                path: `/news/${n.slug}`,
                lastmod: (n.updated_at ?? n.published_at)?.slice(0, 10),
                changefreq: "monthly",
                priority: "0.6",
              });
            }
          }
        } catch (err) {
          console.error("sitemap dynamic entries failed", err);
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
