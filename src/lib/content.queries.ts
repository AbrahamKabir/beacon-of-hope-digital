import { queryOptions } from "@tanstack/react-query";
import {
  getAnnualReports,
  getNewsPosts,
  getPageSections,
  getProgramBySlug,
  getPrograms,
} from "./content.functions";

export const programsQueryOptions = queryOptions({
  queryKey: ["programs"],
  queryFn: () => getPrograms(),
  staleTime: 60_000,
});

export const programBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["program", slug],
    queryFn: () => getProgramBySlug({ data: { slug } }),
    staleTime: 60_000,
  });

export const pageSectionsQueryOptions = (pageKey: string) =>
  queryOptions({
    queryKey: ["page-sections", pageKey],
    queryFn: () => getPageSections({ data: { page_key: pageKey } }),
    staleTime: 60_000,
  });

export const newsPostsQueryOptions = queryOptions({
  queryKey: ["news-posts"],
  queryFn: () => getNewsPosts(),
  staleTime: 60_000,
});

export const annualReportsQueryOptions = queryOptions({
  queryKey: ["annual-reports"],
  queryFn: () => getAnnualReports(),
  staleTime: 60_000,
});
