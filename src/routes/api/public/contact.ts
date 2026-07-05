import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const bodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(2000),
  // Honeypot: browsers won't fill this hidden field; bots often will.
  website: z.string().optional(),
});

function ip(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() ?? "unknown";
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "unknown";
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return json({ error: "Invalid request." }, 400);
        }
        const parsed = bodySchema.safeParse(payload);
        if (!parsed.success) {
          return json(
            { error: parsed.error.issues[0]?.message ?? "Please fix the form." },
            400,
          );
        }
        // Silently accept honeypot hits without persisting.
        if (parsed.data.website && parsed.data.website.trim().length > 0) {
          return json({ ok: true }, 200);
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("contact_submissions").insert({
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || null,
          subject: parsed.data.subject || null,
          message: parsed.data.message,
          ip_address: ip(request),
          user_agent: request.headers.get("user-agent") ?? null,
        });
        if (error) {
          console.error("contact insert failed", error);
          return json({ error: "We couldn't send your message. Please try again." }, 503);
        }
        return json({ ok: true }, 200);
      },
    },
  },
});
