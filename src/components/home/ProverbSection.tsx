import type { HomeSection } from "@/lib/home-content.functions";
import { Container } from "@/components/common/Container";

export function ProverbSection({ section }: { section?: HomeSection }) {
  if (!section) return null;
  const attribution =
    section.extra && typeof section.extra === "object" && !Array.isArray(section.extra)
      ? ((section.extra as Record<string, unknown>).attribution as string | undefined)
      : undefined;

  return (
    <section
      aria-labelledby="proverb-title"
      className="relative py-24 sm:py-32"
    >
      <Container>
        <div className="mx-auto max-w-3xl rounded-[2.5rem] surface-alabaster border border-border/50 shadow-clay p-8 sm:p-14 lg:p-20 text-center">
          {section.eyebrow ? (
            <span className="text-xs uppercase tracking-[0.24em] text-primary font-sans font-medium">
              {section.eyebrow}
            </span>
          ) : null}
          <h2
            id="proverb-title"
            className="mt-6 font-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.15] text-foreground text-balance"
          >
            <span aria-hidden="true" className="mr-2 text-primary/60">
              &ldquo;
            </span>
            {section.title}
            <span aria-hidden="true" className="ml-1 text-primary/60">
              &rdquo;
            </span>
          </h2>
          {attribution ? (
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              — {attribution}
            </p>
          ) : null}
          {section.body ? (
            <p className="mx-auto mt-8 max-w-2xl text-base sm:text-lg text-muted-foreground text-pretty">
              {section.body}
            </p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
