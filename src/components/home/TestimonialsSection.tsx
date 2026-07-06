/**
 * Bilingual, animated testimonials block rendered on the homepage.
 * Reveals on scroll and respects prefers-reduced-motion.
 */
import { useMemo } from "react";
import { Container } from "@/components/common/Container";
import { Quote } from "lucide-react";
import { useScrollReveal } from "@/lib/motion";
import { useLocalized } from "@/lib/localize";
import type { Testimonial } from "@/lib/home-content.functions";

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const localized = useLocalized();
  const featured = useMemo(() => {
    const f = testimonials.filter((t) => t.featured);
    return (f.length > 0 ? f : testimonials).slice(0, 6);
  }, [testimonials]);
  const ref = useScrollReveal<HTMLDivElement>({ y: 28, stagger: 0.1 });

  if (featured.length === 0) return null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-y border-border/40 bg-alabaster/40 py-20 sm:py-28"
    >
      <Container>
        <div ref={ref} className="mx-auto max-w-6xl">
          <header className="mx-auto max-w-2xl text-center" data-reveal>
            <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Voices</p>
            <h2 id="testimonials-heading" className="mt-2 font-editorial text-4xl leading-tight text-foreground">
              Words from the people we serve
            </h2>
          </header>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((t) => (
              <li
                key={t.id}
                data-reveal
                className="group relative overflow-hidden rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-clay"
              >
                <Quote
                  aria-hidden="true"
                  className="absolute right-4 top-4 h-8 w-8 text-primary/10 transition-colors group-hover:text-primary/25"
                />
                <p className="relative font-editorial text-base leading-relaxed text-foreground">
                  “{localized(t as unknown as Record<string, unknown>, "quote")}”
                </p>
                <div className="mt-6 flex items-center gap-3">
                  {t.avatar_url ? (
                    <img
                      src={t.avatar_url}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-border/50"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 font-editorial text-sm text-primary"
                    >
                      {t.author.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{t.author}</p>
                    {t.role && (
                      <p className="truncate text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {t.role}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
