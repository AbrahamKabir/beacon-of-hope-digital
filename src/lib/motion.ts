/**
 * Motion primitives shared across the site.
 * - `usePrefersReducedMotion` — respects the OS-level accessibility toggle.
 * - `useScrollReveal` — GSAP ScrollTrigger entrance for a container's children.
 * - `useGsapReady` — light gate so SSR does not touch window on the server.
 *
 * All GSAP work is dynamically imported so it never lands in the SSR bundle
 * or blocks the initial paint. Reveals bail out entirely for users who ask
 * for reduced motion.
 */
import { useEffect, useMemo, useRef, useState } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const check = () =>
      setReduced(mq.matches || root.classList.contains("a11y-reduced-motion"));
    check();
    mq.addEventListener("change", check);
    const observer = new MutationObserver(check);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mq.removeEventListener("change", check);
      observer.disconnect();
    };
  }, []);
  return reduced;
}

type RevealOpts = {
  /** CSS selector for children to stagger (default: `[data-reveal]`). */
  selector?: string;
  /** Distance in px each item translates from (default: 24). */
  y?: number;
  /** Duration per item in seconds (default: 0.7). */
  duration?: number;
  /** Stagger between items in seconds (default: 0.08). */
  stagger?: number;
  /** Percentage into viewport before triggering, GSAP-style (default: `top 82%`). */
  start?: string;
  /** Set false to replay on every scroll into view (default: true). */
  once?: boolean;
};

/**
 * Reveal all `[data-reveal]` children (or a custom selector) inside `ref`.
 * Pass the returned ref to a section wrapper.
 */
export function useScrollReveal<T extends HTMLElement>(opts: RevealOpts = {}) {
  const ref = useRef<T | null>(null);
  const reduced = usePrefersReducedMotion();
  const config = useMemo(
    () => ({
      selector: opts.selector ?? "[data-reveal]",
      y: opts.y ?? 24,
      duration: opts.duration ?? 0.7,
      stagger: opts.stagger ?? 0.08,
      start: opts.start ?? "top 82%",
      once: opts.once ?? true,
    }),
    [opts.selector, opts.y, opts.duration, opts.stagger, opts.start, opts.once],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (reduced) {
      el.querySelectorAll<HTMLElement>(config.selector).forEach((c) => {
        c.style.opacity = "1";
        c.style.transform = "none";
      });
      return;
    }

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const items = gsap.utils.toArray<HTMLElement>(
        ref.current.querySelectorAll(config.selector),
      );
      if (items.length === 0) return;

      const tween = gsap.fromTo(
        items,
        { opacity: 0, y: config.y },
        {
          opacity: 1,
          y: 0,
          duration: config.duration,
          stagger: config.stagger,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start: config.start,
            toggleActions: config.once ? "play none none none" : "play reverse play reverse",
          },
        },
      );
      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [config, reduced]);

  return ref;
}
