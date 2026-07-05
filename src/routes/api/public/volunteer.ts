import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const INTERESTS = [
  "old_age_home",
  "medical_center",
  "school",
  "fundraising",
  "events",
  "other",
] as const;

const bodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  availability: z.string().trim().max(120).optional().or(z.literal("")),
  interests: z.array(z.enum(INTERESTS)).max(INTERESTS.length).default([]),
  skills: z.string().trim().max(600).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string().optional(), // honeypot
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

export const Route = createFileRoute("/api/public/volunteer")({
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
        if (parsed.data.website && parsed.data.website.trim().length > 0) {
          return json({ ok: true }, 200);
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("volunteer_applications").insert({
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || null,
          city: parsed.data.city || null,
          availability: parsed.data.availability || null,
          interests: parsed.data.interests,
          skills: parsed.data.skills || null,
          message: parsed.data.message || null,
          ip_address: ip(request),
          user_agent: request.headers.get("user-agent") ?? null,
        });
        if (error) {
          console.error("volunteer insert failed", error);
          return json({ error: "We couldn't submit your application. Please try again." }, 503);
        }
        return json({ ok: true }, 200);
      },
    },
  },
});
