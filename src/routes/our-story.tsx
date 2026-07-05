import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { pageSectionsQueryOptions } from "@/lib/content.queries";

export const Route = createFileRoute("/our-story")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(pageSectionsQueryOptions("our-story")),
  head: () => ({
    meta: [
      { title: "Our Story — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "The history of Abdul Ali Shebashram — a philanthropic trust founded by Dr. Md. Shajahan Kabir in Manikganj, Bangladesh, honoring the memory of Haji Abdul Ali.",
      },
      { property: "og:title", content: "Our Story — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "The founder's vision, the campus built in 2011, and the humanitarian trust that began operations in 2016.",
      },
    ],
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
                    <img
                      src={s.media_url}
                      alt={s.media_alt ?? ""}
                      className="h-full w-full object-cover"
                      loading="lazy"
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
