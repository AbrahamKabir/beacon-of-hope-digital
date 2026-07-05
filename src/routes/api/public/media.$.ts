import { createFileRoute } from "@tanstack/react-router";

// Public proxy that serves objects from the private "media" storage bucket
// as stable URLs. This lets us expose CMS-managed images publicly while
// keeping direct bucket access private and RLS-gated.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!path || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("media")
          .download(path);
        if (error || !data) {
          return new Response("Not found", { status: 404 });
        }
        const bytes = await data.arrayBuffer();
        return new Response(bytes, {
          status: 200,
          headers: {
            "content-type": data.type || "application/octet-stream",
            "cache-control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
