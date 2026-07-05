import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/our-work/")({
  head: () => ({
    meta: [
      { title: "Our Work — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Three interconnected wings of service: an old age home, a medical center, and a training school for underprivileged learners.",
      },
      { property: "og:title", content: "Our Work — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Elder care, free healthcare, and free education — the three wings of Abdul Ali Shebashram.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Our Work"
      title="Three wings, one community."
      lede="An old age home, a medical center for residents and neighboring villagers, and a school offering free English and computer training. Dedicated pages for each wing arrive in Phase 3."
    />
  ),
});
