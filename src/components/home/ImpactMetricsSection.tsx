import { useEffect, useRef, useState } from "react";
import type { ImpactMetric } from "@/lib/home-content.functions";
import { Container } from "@/components/common/Container";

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

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    const node = ref.current;
    if (!node) return;

    let animId: number;
    let started = false;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started) {
            started = true;
            const duration = 1600;
            const start = performance.now();
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplay(Math.round(eased * value));
              if (t < 1) animId = requestAnimationFrame(step);
            };
            animId = requestAnimationFrame(step);
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      if (animId) cancelAnimationFrame(animId);
    };
  }, [value, reduced]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

export function ImpactMetricsSection({ metrics }: { metrics: ImpactMetric[] }) {
  if (metrics.length === 0) return null;

  return (
    <section aria-labelledby="impact-title" className="py-20 sm:py-28">
      <Container>
        <div className="max-w-2xl">
          <span className="text-xs uppercase tracking-[0.24em] text-primary font-sans font-medium">
            Ten quiet years
          </span>
          <h2
            id="impact-title"
            className="mt-4 font-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.1] text-balance"
          >
            The work, in numbers.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground text-pretty">
            These are conservative counts. Every entry represents a real person
            welcomed, treated, or taught.
          </p>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((m) => (
            <li
              key={m.id}
              className="flex flex-col justify-between rounded-3xl bg-alabaster/70 border border-border/50 p-6 sm:p-7 shadow-clay-sm min-h-[190px]"
            >
              <div>
                <p className="font-editorial text-5xl sm:text-6xl leading-none text-foreground">
                  <AnimatedNumber value={m.value} />
                  {m.suffix ? (
                    <span className="text-primary">{m.suffix}</span>
                  ) : null}
                </p>
                <p className="mt-3 text-sm font-medium text-foreground/90">
                  {m.label}
                </p>
              </div>
              {m.description ? (
                <p className="mt-3 text-xs sm:text-sm text-muted-foreground text-pretty">
                  {m.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
