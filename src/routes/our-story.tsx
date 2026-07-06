import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Container } from "@/components/common/Container";
import { SmartImage } from "@/components/common/SmartImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import { pageSectionsQueryOptions } from "@/lib/content.queries";
import { buildSeoHead, loadSeo } from "@/lib/seo-head";

export const Route = createFileRoute("/our-story")({
  loader: async ({ context }) => {
    const [seo] = await Promise.all([
      loadSeo(context.queryClient, "/our-story"),
      context.queryClient.ensureQueryData(pageSectionsQueryOptions("our-story")),
    ]);
    return { seo };
  },
  head: ({ loaderData }) =>
    buildSeoHead(loaderData?.seo, {
      title: "Our Story — Abdul Ali Shebashram",
      description:
        "The history of Abdul Ali Shebashram — a philanthropic trust founded by Dr. Md. Shajahan Kabir in Manikganj, Bangladesh, honoring the memory of Haji Abdul Ali.",
      path: "/our-story",
    }),
  component: OurStory,
  errorComponent: ({ error }) => (
    <Container className="py-24">
      <p className="text-sm text-muted-foreground">
        {(error as Error).message}
      </p>
    </Container>
  ),
});

function OurStory() {
  const { data: sections } = useSuspenseQuery(
    pageSectionsQueryOptions("our-story"),
  );

  return (
    <section className="pb-24">
      <Container className="pt-8 sm:pt-14">
        <SectionHeading
          as="h1"
          eyebrow="Our Story"
          title="A trust built in a father's memory."
          lede="Named after Haji Abdul Ali and led by his son Dr. Md. Shajahan Kabir — this is the founder's vision, the campus, and the small family of caregivers making it real."
        />
      </Container>

      <div className="mt-16 flex flex-col gap-24">
        {sections.map((s, i) => (
          <Container key={s.section_key}>
            <div
              className={`grid gap-10 md:grid-cols-12 md:items-center ${
                i % 2 === 1 ? "md:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div className="md:col-span-6">
                {s.eyebrow ? (
                  <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
                    {s.eyebrow}
                  </p>
                ) : null}
                {s.title ? (
                  <h2 className="mt-3 font-editorial text-3xl sm:text-4xl leading-[1.1] text-balance">
                    {s.title}
                  </h2>
                ) : null}
                {s.body ? (
                  <p className="mt-4 text-base leading-relaxed text-foreground/85 text-pretty whitespace-pre-line">
                    {s.body}
                  </p>
                ) : null}
              </div>
              {s.media_url ? (
                <div className="md:col-span-6">
                  <div className="overflow-hidden rounded-3xl shadow-clay-sm">
                    <SmartImage
                      src={s.media_url}
                      alt={s.media_alt ?? ""}
                      priority={i === 0}
                      aspectClassName="aspect-[4/3]"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </div>
                </div>
              ) : (
                <div className="md:col-span-6">
                  <div className="rounded-3xl border border-border/60 bg-alabaster/40 p-10 shadow-clay-sm">
                    <p className="font-editorial text-2xl text-foreground/80">
                      {s.title}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Container>
        ))}
      </div>
    </section>
  );
}
