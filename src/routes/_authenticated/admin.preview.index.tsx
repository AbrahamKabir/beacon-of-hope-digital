import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "motion/react";
import { ArrowLeft, Eye, RefreshCw } from "lucide-react";
import { getHomeContentPreview } from "@/lib/home-content-preview.functions";
import { KenBurnsHero } from "@/components/home/KenBurnsHero";
import { ProverbSection } from "@/components/home/ProverbSection";
import { FutureVisionSection } from "@/components/home/FutureVisionSection";
import { VideoStorySection } from "@/components/home/VideoStorySection";
import { ImpactMetricsSection } from "@/components/home/ImpactMetricsSection";
import { FounderSpotlight } from "@/components/home/FounderSpotlight";

export const Route = createFileRoute("/_authenticated/admin/preview/")({
  head: () => ({
    meta: [
      { title: "Draft preview — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PreviewPage,
});

function PreviewPage() {
  const fetchPreview = useServerFn(getHomeContentPreview);
  const q = useQuery({
    queryKey: ["home-content-preview"],
    queryFn: () => fetchPreview(),
    staleTime: 0,
  });

  return (
    <div className="min-h-screen">
      <PreviewBar onRefresh={() => q.refetch()} refetching={q.isFetching} />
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
          <FounderSpotlight
            section={q.data.sections.founder_spotlight}
            founder={q.data.founder}
          />
        </>
      ) : null}
    </div>
  );
}

function PreviewBar({ onRefresh, refetching }: { onRefresh: () => void; refetching: boolean }) {
  return (
    <motion.div
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-amber-500/40 bg-amber-50/95 px-4 py-2 backdrop-blur"
      role="banner"
    >
      <div className="flex items-center gap-2 text-amber-900">
        <Eye className="h-4 w-4" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-[0.16em]">
          Draft preview — includes unpublished content
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refetching}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/30 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-900 hover:bg-amber-100 disabled:opacity-60"
        >
          <RefreshCw className={`h-3 w-3 ${refetching ? "animate-spin" : ""}`} aria-hidden="true" />
          {refetching ? "Refreshing" : "Refresh"}
        </button>
        <Link
          to="/admin/content"
          className="inline-flex items-center gap-1 rounded-full bg-amber-900 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-50 hover:bg-amber-950"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          Back to CMS
        </Link>
      </div>
    </motion.div>
  );
}
