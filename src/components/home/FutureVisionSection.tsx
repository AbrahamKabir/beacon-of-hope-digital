import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { HomeSection } from "@/lib/home-content.functions";
import { Container } from "@/components/common/Container";

export function FutureVisionSection({ section }: { section?: HomeSection }) {
  if (!section) return null;

  return (
    <section
      aria-labelledby="future-vision-title"
      className="py-20 sm:py-28"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            {section.eyebrow ? (
              <span className="text-xs uppercase tracking-[0.24em] text-primary font-sans font-medium">
                {section.eyebrow}
              </span>
            ) : null}
            <h2
              id="future-vision-title"
              className="mt-4 font-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.1] text-balance"
            >
              {section.title}
            </h2>
            {section.body ? (
              <p className="mt-6 text-base sm:text-lg text-muted-foreground text-pretty">
                {section.body}
              </p>
            ) : null}
            {section.cta_href && section.cta_label ? (
              <Link
                to={section.cta_href}
                className="mt-8 inline-flex items-center gap-2 font-sans text-sm font-medium text-foreground border-b border-primary/50 pb-1 hover:border-primary transition-colors"
              >
                {section.cta_label}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {section.media_url ? (
            <div className="lg:col-span-7 order-1 lg:order-2">
              <figure className="relative overflow-hidden rounded-[2rem] shadow-editorial">
                <img
                  src={section.media_url}
                  alt={section.media_alt ?? ""}
                  className="aspect-[7/5] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
