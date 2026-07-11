import { queryOptions } from "@tanstack/react-query";
import { getAdminStats, type AdminStats } from "./admin-stats.functions";

export const adminStatsQueryOptions = queryOptions<AdminStats>({
  queryKey: ["admin", "stats"],
  queryFn: () => getAdminStats(),
  staleTime: 30_000,
});
