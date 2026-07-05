import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type {
  FounderProfile,
  HomeSection,
} from "@/lib/home-content.functions";
import { Container } from "@/components/common/Container";

interface Props {
  section?: HomeSection;
  founder: FounderProfile | null;
}

export function FounderSpotlight({ section, founder }: Props) {
  if (!founder && !section) return null;

  return (
    <section
      aria-labelledby="founder-title"
      className="py-20 sm:py-28 bg-alabaster/50 border-y border-border/40"
    >
      <Container>
        <div className="grid gap-12 md:grid-cols-12 md:gap-16 items-center">
          {founder?.portrait_url ? (
            <div className="md:col-span-5">
              <figure className="relative overflow-hidden rounded-[2rem] shadow-editorial max-w-md">
                <img
                  src={founder.portrait_url}
                  alt={
                    founder.portrait_alt ??
                    `Portrait of ${founder.name}`
                  }
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-5 text-canvas">
                  <p className="font-editorial text-lg">{founder.name}</p>
                  {founder.role ? (
                    <p className="text-xs uppercase tracking-[0.2em] text-canvas/80">
                      {founder.role}
                    </p>
                  ) : null}
                </figcaption>
              </figure>
            </div>
          ) : null}

          <div className={founder?.portrait_url ? "md:col-span-7" : "md:col-span-12"}>
            {section?.eyebrow ? (
              <span className="text-xs uppercase tracking-[0.24em] text-primary font-sans font-medium">
                {section.eyebrow}
              </span>
            ) : null}
            <h2
              id="founder-title"
              className="mt-4 font-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.1] text-balance"
            >
              {section?.title ?? founder?.name}
            </h2>
            {section?.body ? (
              <p className="mt-6 text-base sm:text-lg text-muted-foreground text-pretty">
                {section.body}
              </p>
            ) : null}

            {founder?.born_on || founder?.birthplace ? (
              <dl className="mt-8 grid gap-4 sm:grid-cols-2 text-sm max-w-lg">
                {founder.born_on ? (
                  <div className="border-t border-border/60 pt-3">
                    <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Born
                    </dt>
                    <dd className="mt-1 text-foreground">{founder.born_on}</dd>
                  </div>
                ) : null}
                {founder.birthplace ? (
                  <div className="border-t border-border/60 pt-3">
                    <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Birthplace
                    </dt>
                    <dd className="mt-1 text-foreground">{founder.birthplace}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            {section?.cta_href && section.cta_label ? (
              <Link
                to={section.cta_href}
                className="mt-8 inline-flex items-center gap-2 font-sans text-sm font-medium text-foreground border-b border-primary/50 pb-1 hover:border-primary transition-colors"
              >
                {section.cta_label}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
