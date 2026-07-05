import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/our-work/old-age-home")({
  head: () => ({
    meta: [
      { title: "Old Age Home — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "A dignified residence for elders in Manikganj — twenty furnished rooms, 24-hour supervision, medical care, and a library.",
      },
      { property: "og:title", content: "Old Age Home — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Residence, meals, nursing, and companionship for elders — regardless of religion, caste, or means.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Old Age Home"
      title="A home where age is honored."
      lede="Twenty furnished private and semi-private rooms, three daily meals, 24-hour supervision, physiotherapy, and companionship. The full program page arrives in Phase 3."
    />
  ),
});
