import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { programsQueryOptions } from "@/lib/content.queries";
import { useSeoOverride } from "@/lib/use-seo-override";
import { buildSeoHead, loadSeo } from "@/lib/seo-head";

export const Route = createFileRoute("/our-work/")({
  loader: async ({ context }) => {
    const [seo] = await Promise.all([
      loadSeo(context.queryClient, "/our-work"),
      context.queryClient.ensureQueryData(programsQueryOptions),
    ]);
    return { seo };
  },
  head: ({ loaderData }) =>
    buildSeoHead(loaderData?.seo, {
      title: "Our Work — Abdul Ali Shebashram",
      description:
        "Three interconnected wings of service: an old age home, a medical center, and a school for underprivileged learners in Manikganj, Bangladesh.",
      path: "/our-work",
    }),
  component: OurWorkIndex,
  errorComponent: ({ error }) => (
    <Container className="py-24">
      <p className="text-sm text-muted-foreground">
        {(error as Error).message}
      </p>
    </Container>
  ),
});

function OurWorkIndex() {
  const { data: programs } = useSuspenseQuery(programsQueryOptions);
  useSeoOverride("/our-work");


  return (
    <section className="pb-24">
      <Container className="pt-8 sm:pt-14">
        <SectionHeading
          as="h1"
          eyebrow="Our Work"
          title="Three wings, one community."
          lede="A campus in Harirampur, Manikganj — where elder care, primary healthcare, and free education operate side by side, in service to the same neighbors."
        />
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {programs.map((p) => (
            <Link
              key={p.id}
              to="/our-work/$slug"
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
              ) : null}
              <div className="flex flex-1 flex-col gap-3 p-6">
                <h2 className="font-editorial text-2xl leading-tight">
                  {p.name}
                </h2>
                {p.tagline ? (
                  <p className="text-sm text-muted-foreground text-pretty">
                    {p.tagline}
                  </p>
                ) : null}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-medium text-primary">
                  Explore
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
