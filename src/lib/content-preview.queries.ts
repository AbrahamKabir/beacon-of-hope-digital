import { queryOptions } from "@tanstack/react-query";
import {
  getProgramsPreview,
  getProgramBySlugPreview,
  getNewsPostsPreview,
} from "./content-preview.functions";
import { getHomeContentPreview } from "./home-content-preview.functions";

/**
 * Shared query options for /admin/preview surfaces.
 *
 * These have a short but non-zero `staleTime` so that navigating between the
 * preview index and detail pages (and back) doesn't re-hit Supabase on every
 * click — React Query dedupes concurrent subscribers and serves cached data
 * for `staleTime` ms. The PreviewBar "Refresh" button still forces a refetch.
 */
const PREVIEW_STALE = 15_000; // 15s dedupe window
const PREVIEW_GC = 5 * 60_000; // keep in memory 5 min after unmount

export const previewHomeQueryOptions = queryOptions({
  queryKey: ["preview", "home"],
  queryFn: () => getHomeContentPreview(),
  staleTime: PREVIEW_STALE,
  gcTime: PREVIEW_GC,
});

export const previewProgramsQueryOptions = queryOptions({
  queryKey: ["preview", "programs"],
  queryFn: () => getProgramsPreview(),
  staleTime: PREVIEW_STALE,
  gcTime: PREVIEW_GC,
});

export const previewProgramBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["preview", "program", slug],
    queryFn: () => getProgramBySlugPreview({ data: { slug } }),
    staleTime: PREVIEW_STALE,
    gcTime: PREVIEW_GC,
  });

export const previewNewsQueryOptions = queryOptions({
  queryKey: ["preview", "news"],
  queryFn: () => getNewsPostsPreview(),
  staleTime: PREVIEW_STALE,
  gcTime: PREVIEW_GC,
});
