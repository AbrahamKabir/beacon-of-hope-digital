import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "Transparency — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Annual reports, financial statements, and an honest account of how donations are allocated.",
      },
      { property: "og:title", content: "Transparency — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Downloadable annual reports and a plain-spoken summary of fund allocation.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Transparency"
      title="Honesty is the foundation of trust."
      lede="Downloadable annual reports and a plain-spoken account of how every donation is used. Live reports arrive in Phase 3."
    />
  ),
});
