import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PreviewBar } from "@/components/admin/PreviewBar";
import { getProgramsPreview } from "@/lib/content-preview.functions";

export const Route = createFileRoute("/_authenticated/admin/preview/our-work/")({
  component: OurWorkPreviewIndex,
});

function OurWorkPreviewIndex() {
  const fetchPrograms = useServerFn(getProgramsPreview);
  const q = useQuery({
    queryKey: ["preview", "programs"],
    queryFn: () => fetchPrograms(),
    staleTime: 0,
  });

  return (
    <div className="min-h-screen">
      <PreviewBar onRefresh={() => q.refetch()} refetching={q.isFetching} label="Draft preview — Our Work" />
      <section className="pb-24">
        <Container className="pt-8 sm:pt-14">
          <SectionHeading
            as="h1"
            eyebrow="Our Work · Draft preview"
            title="All programs (published + drafts)."
            lede="Draft programs appear alongside published ones so you can preview layouts, hero images, and copy before shipping."
          />
          {q.isLoading ? (
            <p className="mt-10 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {q.data?.map((p) => {
                const published = (p as unknown as { is_published: boolean }).is_published ?? true;
                return (
                  <Link
                    key={p.id}
                    to="/admin/preview/our-work/$slug"
                    params={{ slug: p.slug }}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-alabaster/60 shadow-clay-sm transition hover:shadow-clay"
                  >
                    {p.hero_image_url ? (
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={p.hero_image_url}
                          alt={p.hero_image_alt ?? p.name}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full bg-muted" />
                    )}
                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          /{p.slug}
                        </span>
                        <StatusBadge published={published} />
                      </div>
                      <h2 className="font-editorial text-2xl leading-tight">{p.name}</h2>
                      {p.tagline ? (
                        <p className="text-sm text-muted-foreground text-pretty">{p.tagline}</p>
                      ) : null}
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-medium text-primary">
                        Preview
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
              {q.data?.length === 0 && (
                <p className="text-sm text-muted-foreground">No programs yet.</p>
              )}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}
