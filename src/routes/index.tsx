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

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(homeContentQueryOptions),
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
  const { slides, sections, metrics, founder } = data;

  return (
    <>
      <KenBurnsHero slides={slides} />
      <ProverbSection section={sections.proverb} />
      <FutureVisionSection section={sections.future_vision} />
      <VideoStorySection section={sections.video_story} />
      <ImpactMetricsSection metrics={metrics} />
      <FounderSpotlight section={sections.founder_spotlight} founder={founder} />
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
