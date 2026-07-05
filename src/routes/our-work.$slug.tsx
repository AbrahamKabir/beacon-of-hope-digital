import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CtaLink } from "@/components/common/CtaButton";
import { programBySlugQueryOptions } from "@/lib/content.queries";

export const Route = createFileRoute("/our-work/$slug")({
  loader: async ({ context, params }) => {
    const program = await context.queryClient.ensureQueryData(
      programBySlugQueryOptions(params.slug),
    );
    if (!program) throw notFound();
    return program;
  },
  head: ({ loaderData }) => {
    const p = loaderData;
    if (!p) return { meta: [] };
    return {
      meta: [
        { title: `${p.name} — Abdul Ali Shebashram` },
        { name: "description", content: p.tagline ?? p.name },
        { property: "og:title", content: `${p.name} — Abdul Ali Shebashram` },
        { property: "og:description", content: p.tagline ?? p.name },
        ...(p.hero_image_url
          ? [
              { property: "og:image", content: p.hero_image_url },
              { name: "twitter:image", content: p.hero_image_url },
            ]
          : []),
      ],
    };
  },
  component: ProgramPage,
  notFoundComponent: () => (
    <Container className="py-24 text-center">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">404</p>
      <h1 className="mt-4 font-editorial text-3xl">Program not found.</h1>
      <Link to="/our-work" className="mt-6 inline-block text-primary underline">
        Back to Our Work
      </Link>
    </Container>
  ),
  errorComponent: ({ error }) => (
    <Container className="py-24">
      <p className="text-sm text-muted-foreground">
        {(error as Error).message}
      </p>
    </Container>
  ),
});

function ProgramPage() {
  const { slug } = Route.useParams();
  const { data: program } = useSuspenseQuery(programBySlugQueryOptions(slug));
  if (!program) return null;

  return (
    <article className="pb-24">
      {program.hero_image_url ? (
        <div className="relative h-[52vh] min-h-[380px] w-full overflow-hidden">
          <img
            src={program.hero_image_url}
            alt={program.hero_image_alt ?? program.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <Container className="absolute inset-x-0 bottom-0 pb-10">
            <Link
              to="/our-work"
              className="inline-flex items-center gap-1.5 text-sm text-background/90 hover:text-background"
            >
              <ArrowLeft className="h-4 w-4" /> Our Work
            </Link>
            <h1 className="mt-4 font-editorial text-4xl text-background sm:text-5xl md:text-6xl leading-[1.05] text-balance drop-shadow">
              {program.name}
            </h1>
            {program.tagline ? (
              <p className="mt-3 max-w-2xl text-lg text-background/90 text-pretty drop-shadow">
                {program.tagline}
              </p>
            ) : null}
          </Container>
        </div>
      ) : (
        <Container className="pt-8">
          <SectionHeading
            as="h1"
            eyebrow="Our Work"
            title={program.name}
            lede={program.tagline ?? undefined}
          />
        </Container>
      )}

      <Container className="mt-14 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          {program.body ? (
            <p className="font-editorial text-lg leading-relaxed text-foreground/90 text-pretty whitespace-pre-line">
              {program.body}
            </p>
          ) : null}

          {program.features.length > 0 ? (
            <div className="mt-10">
              <h2 className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
                What we offer
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {program.features.map((f, i) => (
                  <li
                    key={i}
                    className="flex gap-3 rounded-2xl border border-border/60 bg-alabaster/60 p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">{f.title}</p>
                      {f.detail ? (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {f.detail}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="md:col-span-5">
          {program.stats.length > 0 ? (
            <div className="rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm">
              <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
                By the numbers
              </p>
              <dl className="mt-4 grid gap-4">
                {program.stats.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-baseline justify-between border-b border-border/50 pb-3 last:border-0 last:pb-0"
                  >
                    <dt className="text-sm text-muted-foreground">{s.label}</dt>
                    <dd className="font-editorial text-2xl text-foreground">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <CtaLink to="/donate" variant="donate">
              Support this program
            </CtaLink>
            <CtaLink to="/volunteer" variant="ghost">
              Volunteer
            </CtaLink>
          </div>
        </aside>
      </Container>
    </article>
  );
}
