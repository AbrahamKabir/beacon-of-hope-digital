import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Stories, announcements, and gallery updates from Abdul Ali Shebashram.",
      },
      { property: "og:title", content: "News — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Announcements, blog posts, and gallery updates from our campus and community programs.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="News"
      title="Stories from the campus."
      lede="An editorial feed of blog posts, announcements, and gallery updates. Filterable by wing. Live content arrives in Phase 3."
    />
  ),
});
