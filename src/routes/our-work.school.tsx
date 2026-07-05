import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/our-work/school")({
  head: () => ({
    meta: [
      { title: "School — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Free English language and computer training for underprivileged students and women in Manikganj, Bangladesh.",
      },
      { property: "og:title", content: "School — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "The Computer Training Center and English Language Learning Center — building livelihoods through practical skills.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="School"
      title="Learning as a way out."
      lede="Free digital literacy and English language courses for underprivileged learners — primarily women — with certificates on completion."
    />
  ),
});
