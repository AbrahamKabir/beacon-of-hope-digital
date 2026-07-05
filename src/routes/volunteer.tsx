import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/volunteer")({
  head: () => ({
    meta: [
      { title: "Volunteer — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Contribute your time to elder care, teaching, healthcare outreach, or fundraising with Abdul Ali Shebashram.",
      },
      { property: "og:title", content: "Volunteer — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Join us as a teacher, healthcare volunteer, community organizer, or fundraiser.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Volunteer"
      title="Bring your skills to the village."
      lede="Students, professionals, and community members are welcome. The full volunteer intake form arrives in Phase 4."
    />
  ),
});
