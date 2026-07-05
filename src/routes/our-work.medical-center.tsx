import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/our-work/medical-center")({
  head: () => ({
    meta: [
      { title: "Medical Center — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Free medical checkups, weekly physician visits, physiotherapy, and community health camps for residents and neighboring villagers.",
      },
      { property: "og:title", content: "Medical Center — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Free primary healthcare and physiotherapy for elders and neighboring villagers.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Medical Center"
      title="Free care for those who need it most."
      lede="Regular checkups, weekly physician visits, medication assistance, and physiotherapy — extended to nearby villagers through community camps."
    />
  ),
});
