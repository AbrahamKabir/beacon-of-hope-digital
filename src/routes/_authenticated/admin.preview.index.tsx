import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getHomeContentPreview } from "@/lib/home-content-preview.functions";
import { KenBurnsHero } from "@/components/home/KenBurnsHero";
import { ProverbSection } from "@/components/home/ProverbSection";
import { FutureVisionSection } from "@/components/home/FutureVisionSection";
import { VideoStorySection } from "@/components/home/VideoStorySection";
import { ImpactMetricsSection } from "@/components/home/ImpactMetricsSection";
import { FounderSpotlight } from "@/components/home/FounderSpotlight";
import { PreviewBar } from "@/components/admin/PreviewBar";

export const Route = createFileRoute("/_authenticated/admin/preview/")({
  component: PreviewIndex,
});

function PreviewIndex() {
  const fetchPreview = useServerFn(getHomeContentPreview);
  const q = useQuery({
    queryKey: ["home-content-preview"],
    queryFn: () => fetchPreview(),
    staleTime: 0,
  });

  return (
    <div className="min-h-screen">
      <PreviewBar onRefresh={() => q.refetch()} refetching={q.isFetching} label="Draft preview — Home" />
      {q.isLoading ? (
        <p className="p-10 text-sm text-muted-foreground">Loading preview…</p>
      ) : q.isError ? (
        <p role="alert" className="p-10 text-sm text-destructive">
          {(q.error as Error).message}
        </p>
      ) : q.data ? (
        <>
          <KenBurnsHero slides={q.data.slides} />
          <ProverbSection section={q.data.sections.proverb} />
          <FutureVisionSection section={q.data.sections.future_vision} />
          <VideoStorySection section={q.data.sections.video_story} />
          <ImpactMetricsSection metrics={q.data.metrics} />
          <FounderSpotlight section={q.data.sections.founder_spotlight} founder={q.data.founder} />
        </>
      ) : null}
    </div>
  );
}
