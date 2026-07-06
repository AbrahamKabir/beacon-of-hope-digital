import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Server functions for admin-only user management.
 * All checks happen server-side; RLS + the SECURITY DEFINER admin_* RPCs
 * are the durable enforcement layer.
 */

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(["admin", "editor", "viewer"]).default("editor"),
});

async function assertAdmin(supabase: {
  rpc: (fn: string, args: { _user_id: string; _role: string }) => Promise<{ data: unknown; error: { message: string } | null }>;
}, userId: string) {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

/**
 * Invite a user by email and pre-assign them a role.
 * Uses the admin API (service role) — requires 'admin' role for the caller.
 */
export const inviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inviteSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Look up or invite the user.
    const { data: invited, error: invErr } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      data.email,
    );
    if (invErr) {
      // If already a user, fall through and fetch their id.
      if (!/already/i.test(invErr.message)) {
        throw new Error(invErr.message);
      }
    }

    let userId = invited?.user?.id;
    if (!userId) {
      // Fall back to lookup by email
      const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 200,
      });
      if (listErr) throw new Error(listErr.message);
      const found = list.users.find((u) => u.email?.toLowerCase() === data.email);
      if (!found) throw new Error("Could not resolve invited user");
      userId = found.id;
    }

    // Assign role via the admin RPC (which double-checks the caller is admin).
    const { error: assignErr } = await context.supabase.rpc("admin_assign_role", {
      _target: userId,
      _role: data.role,
    });
    if (assignErr) throw new Error(assignErr.message);

    return { ok: true, userId, email: data.email, role: data.role };
  });
