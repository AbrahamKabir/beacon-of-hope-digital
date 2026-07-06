import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Images } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SmartImage } from "@/components/common/SmartImage";
import { supabase } from "@/integrations/supabase/client";
import { useLocalized } from "@/lib/localize";
import { useScrollReveal } from "@/lib/motion";
import { buildSeoHead, loadSeo } from "@/lib/seo-head";

type Album = {
  id: string;
  slug: string;
  title: string;
  title_bn: string | null;
  description: string | null;
  description_bn: string | null;
  cover_url: string | null;
};

const galleryQueryOptions = queryOptions({
  queryKey: ["public", "gallery-albums"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("gallery_albums")
      .select("id,slug,title,title_bn,description,description_bn,cover_url")
      .eq("published", true)
      .order("sort_order");
    if (error) throw error;
    return (data ?? []) as Album[];
  },
  staleTime: 60_000,
});

export const Route = createFileRoute("/gallery")({
  loader: async ({ context }) => {
    const [seo] = await Promise.all([
      loadSeo(context.queryClient, "/gallery"),
      context.queryClient.ensureQueryData(galleryQueryOptions),
    ]);
    return { seo };
  },
  head: ({ loaderData }) =>
    buildSeoHead(loaderData?.seo, {
      title: "Gallery — Abdul Ali Shebashram",
      description:
        "Photographs and videos from our campus, residents, students, and volunteers.",
      path: "/gallery",
    }),
  component: GalleryPage,
  errorComponent: ({ error }) => (
    <div role="alert" className="p-10 text-sm text-destructive">
      {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="p-10 text-sm">No gallery yet.</div>,
});

function GalleryPage() {
  const { data: albums } = useSuspenseQuery(galleryQueryOptions);
  const pick = useLocalized();
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <section className="pb-24 pt-8">
      <Container>
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-primary">Gallery</p>
          <h1 className="mt-3 font-editorial text-4xl sm:text-5xl">Moments from our campus</h1>
          <p className="mt-3 text-muted-foreground">
            Residents, students, medical outreach, volunteer days — the everyday life of the shebashram.
          </p>
        </motion.header>

        {albums.length === 0 ? (
          <div className="mt-16 grid place-items-center rounded-3xl border border-dashed border-border bg-alabaster/40 p-16 text-center">
            <Images className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">Albums are coming soon.</p>
          </div>
        ) : (
          <div ref={revealRef} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a) => (
              <Link
                key={a.id}
                to="/gallery"
                data-reveal
                className="group relative block overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm transition hover:-translate-y-1 hover:shadow-clay"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {a.cover_url ? (
                    <SmartImage
                      src={a.cover_url}
                      alt={pick(a, "title")}
                      priority={false}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-muted-foreground">
                      <Images className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-editorial text-xl leading-tight">{pick(a, "title")}</h2>
                  {pick(a, "description") && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{pick(a, "description")}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
