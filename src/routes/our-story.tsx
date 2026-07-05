import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "The history of Abdul Ali Shebashram — a philanthropic trust founded by Dr. Md. Shajahan Kabir in Manikganj, Bangladesh, honoring the memory of Haji Abdul Ali.",
      },
      { property: "og:title", content: "Our Story — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "The founder's vision, the campus built in 2011, and the humanitarian trust that began operations in 2016.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Our Story"
      title="A trust built in a father's memory."
      lede="Named after Haji Abdul Ali and led by his son Dr. Md. Shajahan Kabir — this chapter of the site will hold the full founder biography, campus history, governance, and long-term vision."
    />
  ),
});
