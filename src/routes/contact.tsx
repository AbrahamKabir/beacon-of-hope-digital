import { createFileRoute } from "@tanstack/react-router";
import { PagePlaceholder } from "@/components/common/PagePlaceholder";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Reach Abdul Ali Shebashram by phone, WhatsApp, email, or in person at our campus in Harirampur, Manikganj.",
      },
      { property: "og:title", content: "Contact — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Phone, WhatsApp, email, address, and directions to our Manikganj campus.",
      },
    ],
  }),
  component: () => (
    <PagePlaceholder
      eyebrow="Contact"
      title="Come visit. Or write."
      lede="Our campus welcomes visitors year-round. The inquiry form, map, and full contact details arrive in Phase 4."
    />
  ),
});
