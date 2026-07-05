import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Support elders, patients, and learners at Abdul Ali Shebashram through bKash or bank transfer.",
      },
      { property: "og:title", content: "Donate — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "One donation supports elder care, free medical services, and free education in a single community.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Donate"
      title="Your gift becomes their day."
      lede="A focused giving experience with bKash and bank transfer arrives in Phase 4. For now, please reach us via the Contact page."
    />
  ),
});
