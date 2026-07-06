import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { homeContentQueryOptions } from "@/lib/home-content.queries";
import { KenBurnsHero } from "@/components/home/KenBurnsHero";
import { ProverbSection } from "@/components/home/ProverbSection";
import { FutureVisionSection } from "@/components/home/FutureVisionSection";
import { VideoStorySection } from "@/components/home/VideoStorySection";
import { ImpactMetricsSection } from "@/components/home/ImpactMetricsSection";
import { FounderSpotlight } from "@/components/home/FounderSpotlight";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { useSeoOverride } from "@/lib/use-seo-override";
import { buildSeoHead, loadSeo } from "@/lib/seo-head";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [seo, home] = await Promise.all([
      loadSeo(context.queryClient, "/"),
      context.queryClient.ensureQueryData(homeContentQueryOptions),
    ]);
    return { seo, lcp: home?.slides?.[0]?.image_url ?? null };
  },
  head: ({ loaderData }) => {
    const base = buildSeoHead(loaderData?.seo, {
      title: "Abdul Ali Shebashram — Elder care, healthcare & education in Manikganj",
      description:
        "A philanthropic trust honoring Haji Abdul Ali — providing free elder care, medical services, and education in Harirampur, Manikganj, Bangladesh.",
      path: "/",
    });
    if (loaderData?.lcp) {
      base.links = [
        ...(base.links ?? []),
        { rel: "preload", as: "image", href: loaderData.lcp, fetchpriority: "high" },
      ];
    }
    return base;
  },
  component: Home,
  errorComponent: HomeError,
  pendingComponent: HomeSkeleton,
});

function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeContent() {
  const { data } = useSuspenseQuery(homeContentQueryOptions);
  const { slides, sections, sectionOrder, metrics, founder, testimonials } = data;
  useSeoOverride("/");

  const isVisible = (key: string) => sectionOrder.length === 0 || sectionOrder.includes(key);

  return (
    <>
      <KenBurnsHero slides={slides} />
      {isVisible("proverb") && sections.proverb && <ProverbSection section={sections.proverb} />}
      {isVisible("future_vision") && sections.future_vision && (
        <FutureVisionSection section={sections.future_vision} />
      )}
      {isVisible("video_story") && sections.video_story && (
        <VideoStorySection section={sections.video_story} />
      )}
      <ImpactMetricsSection metrics={metrics} />
      {isVisible("founder_spotlight") && sections.founder_spotlight && (
        <FounderSpotlight section={sections.founder_spotlight} founder={founder} />
      )}
      <TestimonialsSection testimonials={testimonials} />
    </>
  );
}

function HomeSkeleton() {
  return (
    <div className="min-h-[80vh] w-full animate-pulse bg-alabaster/50" aria-hidden="true" />
  );
}

function HomeError({ error }: { error: Error }) {
  console.error(error);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-editorial text-3xl text-foreground">
          The homepage couldn't load.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Please refresh, or return in a moment.
        </p>
      </div>
    </div>
  );
}
