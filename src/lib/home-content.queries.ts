import { queryOptions } from "@tanstack/react-query";
import { getHomeContent } from "./home-content.functions";

export const homeContentQueryOptions = queryOptions({
  queryKey: ["home-content"],
  queryFn: () => getHomeContent(),
  staleTime: 60_000,
});
