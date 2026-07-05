import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlide } from "@/lib/home-content.functions";
import { CtaLink } from "@/components/common/CtaButton";
import { Container } from "@/components/common/Container";
import { useTranslation } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 6000;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    q.addEventListener("change", onChange);
    return () => q.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function KenBurnsHero({ slides }: { slides: HeroSlide[] }) {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (slides.length <= 1 || reduced) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [slides.length, reduced]);

  if (slides.length === 0) return null;

  const go = (delta: number) => {
    setActive((i) => (i + delta + slides.length) % slides.length);
  };

  return (
    <section
      aria-label="Introduction"
      className="relative -mt-24 sm:-mt-28 h-[92vh] min-h-[560px] max-h-[860px] w-full overflow-hidden"
    >
      {/* Slides */}
      <div className="absolute inset-0">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            aria-hidden={i !== active}
            className={cn(
              "absolute inset-0 transition-opacity duration-[1400ms] ease-out",
              i === active ? "opacity-100" : "opacity-0",
            )}
          >
            <img
              src={slide.image_url}
              alt={slide.image_alt}
              className={cn(
                "h-full w-full object-cover will-change-transform",
                i === active && !reduced && "animate-kenburns",
              )}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/25 to-foreground/10"
            />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-end pb-16 sm:pb-24">
        <Container>
          <div className="max-w-2xl text-canvas">
            {slides.map((slide, i) => (
              <div
                key={slide.id}
                aria-hidden={i !== active}
                className={cn(
                  "flex flex-col gap-4 transition-all duration-700",
                  i === active
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-3 pointer-events-none absolute",
                )}
              >
                {slide.eyebrow ? (
                  <span className="inline-flex w-fit items-center rounded-full border border-canvas/30 bg-foreground/30 backdrop-blur px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-canvas/90">
                    {slide.eyebrow}
                  </span>
                ) : null}
                <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.05] text-balance text-canvas">
                  {slide.title}
                </h1>
                {slide.subtitle ? (
                  <p className="max-w-xl text-base sm:text-lg text-canvas/85 text-pretty">
                    {slide.subtitle}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-3">
                  <CtaLink to="/donate" variant="donate">
                    {t("home.ctaDonate")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </CtaLink>
                  {slide.cta_href && slide.cta_label ? (
                    <Link
                      to={slide.cta_href}
                      className="inline-flex items-center gap-2 rounded-full border border-canvas/40 bg-foreground/20 backdrop-blur px-5 min-h-11 text-sm font-medium text-canvas hover:bg-foreground/30 transition-colors"
                    >
                      {slide.cta_label}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 right-4 sm:right-8 z-20 flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(-1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-canvas/40 bg-foreground/30 backdrop-blur text-canvas hover:bg-foreground/50 transition"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-canvas/40 bg-foreground/30 backdrop-blur text-canvas hover:bg-foreground/50 transition"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Progress pills */}
      {slides.length > 1 && (
        <div
          role="tablist"
          aria-label="Hero slides"
          className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1.5 sm:left-auto sm:right-auto sm:translate-x-0 sm:bottom-8 sm:left-8"
        >
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              role="tab"
              aria-selected={i === active}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === active ? "w-10 bg-canvas" : "w-4 bg-canvas/40 hover:bg-canvas/60",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
