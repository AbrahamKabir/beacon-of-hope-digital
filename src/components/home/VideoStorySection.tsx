import { useState } from "react";
import { Play } from "lucide-react";
import type { HomeSection } from "@/lib/home-content.functions";
import { Container } from "@/components/common/Container";
import { cn } from "@/lib/utils";

interface VideoExtra {
  provider?: string;
  embed_url?: string;
  embed_width?: number;
  embed_height?: number;
  source_label?: string;
}

export function VideoStorySection({ section }: { section?: HomeSection }) {
  const [playing, setPlaying] = useState(false);

  if (!section) return null;

  const extra =
    (section.extra && typeof section.extra === "object" && !Array.isArray(section.extra)
      ? (section.extra as VideoExtra)
      : {}) as VideoExtra;
  const embedUrl = extra.embed_url;
  const sourceLabel = extra.source_label;

  const autoplayUrl = embedUrl
    ? embedUrl + (embedUrl.includes("?") ? "&" : "?") + "autoplay=1"
    : undefined;

  return (
    <section
      aria-labelledby="video-story-title"
      className="py-20 sm:py-28 bg-alabaster/50"
    >
      <Container>
        <div className="grid gap-10 md:grid-cols-12 md:gap-14 items-center">
          <div className="md:col-span-4">
            {section.eyebrow ? (
              <span className="text-xs uppercase tracking-[0.24em] text-primary font-sans font-medium">
                {section.eyebrow}
              </span>
            ) : null}
            <h2
              id="video-story-title"
              className="mt-4 font-editorial text-3xl sm:text-4xl leading-[1.15] text-balance"
            >
              {section.title}
            </h2>
            {section.body ? (
              <p className="mt-5 text-sm sm:text-base text-muted-foreground text-pretty">
                {section.body}
              </p>
            ) : null}
            {sourceLabel ? (
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Source · {sourceLabel}
              </p>
            ) : null}
          </div>

          <div className="md:col-span-8">
            <div
              className={cn(
                "relative overflow-hidden rounded-[2rem] shadow-editorial border border-border/40 bg-foreground",
              )}
              style={{ aspectRatio: "16 / 9" }}
            >
              {!playing && (
                <>
                  {section.media_url ? (
                    <img
                      src={section.media_url}
                      alt={section.media_alt ?? ""}
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent"
                  />
                  {autoplayUrl ? (
                    <button
                      type="button"
                      onClick={() => setPlaying(true)}
                      aria-label={`Play video: ${section.title ?? "documentary"}`}
                      className="absolute inset-0 flex items-center justify-center group focus-visible:outline-none"
                    >
                      <span className="inline-flex items-center justify-center h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-canvas/95 text-foreground shadow-editorial transition-transform group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-canvas/80">
                        <Play
                          className="h-8 w-8 sm:h-9 sm:w-9 translate-x-0.5"
                          aria-hidden="true"
                          fill="currentColor"
                        />
                      </span>
                      <span className="sr-only">Play</span>
                    </button>
                  ) : null}
                </>
              )}
              {playing && autoplayUrl && (
                <iframe
                  src={autoplayUrl}
                  title={section.title ?? "Documentary video"}
                  className="absolute inset-0 h-full w-full"
                  frameBorder={0}
                  scrolling="no"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
