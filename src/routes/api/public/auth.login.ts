import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    // First entry is the original client; the rest are proxies.
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

export const Route = createFileRoute("/api/public/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return json({ error: "Invalid request body." }, 400);
        }

        const parsed = bodySchema.safeParse(payload);
        if (!parsed.success) {
          return json({ error: "Enter a valid email and password." }, 400);
        }
        const { email, password } = parsed.data;
        const ip = clientIp(request);

        const userAgent = request.headers.get("user-agent") ?? undefined;

        // Import server-only admin client inside the handler (never at module scope in a route file).
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const logEvent = async (
          event_type: "login_success" | "login_failure" | "login_blocked",
          user_id?: string | null,
          metadata: Record<string, unknown> = {},
        ) => {
          const { error: logErr } = await supabaseAdmin.from("security_audit_log").insert({
            event_type,
            email,
            ip_address: ip,
            user_agent: userAgent,
            user_id: user_id ?? null,
            metadata: metadata as never,
          });
          if (logErr) console.error("security_audit_log insert failed", logErr);
        };

        // Rate-limit check — combined by IP OR email over the last 15 minutes.
        const { data: failuresData, error: rateErr } = await supabaseAdmin.rpc(
          "recent_login_failures",
          { _ip: ip, _email: email },
        );
        if (rateErr) {
          console.error("rate-limit check failed", rateErr);
          return json({ error: "Login temporarily unavailable. Please try again." }, 503);
        }

        const failures = Number(failuresData ?? 0);
        if (failures >= MAX_FAILURES) {
          const retryAfterSec = WINDOW_MINUTES * 60;
          await logEvent("login_blocked", null, { failures, retry_after_sec: retryAfterSec });
          return json(
            {
              error:
                "Too many failed attempts. For your security, please wait 15 minutes before trying again.",
              retry_after_sec: retryAfterSec,
            },
            429,
            { "retry-after": String(retryAfterSec) },
          );
        }

        // Attempt sign-in with the publishable (anon) client — no session persistence server-side.
        const authClient = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          { auth: { persistSession: false, autoRefreshToken: false, storage: undefined } },
        );

        const { data, error } = await authClient.auth.signInWithPassword({ email, password });

        const success = !error && !!data.session;
        // Await failed-attempt inserts so the rate limiter sees them on the next call.
        // Successful attempts can be logged best-effort.
        if (success) {
          void supabaseAdmin.from("login_attempts").insert({ ip_address: ip, email, success });
        } else {
          await supabaseAdmin.from("login_attempts").insert({ ip_address: ip, email, success });
        }
        await logEvent(success ? "login_success" : "login_failure", data.user?.id ?? null);

        if (error || !data.session) {
          return json({ error: "Incorrect email or password." }, 401);
        }

        // Return the session so the browser can hydrate via supabase.auth.setSession().
        return json(
          {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_at: data.session.expires_at,
            expires_in: data.session.expires_in,
            token_type: data.session.token_type,
            user: { id: data.user?.id, email: data.user?.email },
          },
          200,
        );
      },
    },
  },
});
