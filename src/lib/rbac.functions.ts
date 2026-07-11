import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Admin-only user + invite management.
 * RLS + the SECURITY DEFINER admin_* / accept_invite RPCs are the durable
 * enforcement layer; these server fns wrap them with the current session.
 */

const roleSchema = z.enum(["super_admin", "admin", "editor", "viewer"]);

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: roleSchema.default("editor"),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("is_at_least_admin", {
    _user_id: userId,
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

/**
 * Create an invite row and send the Supabase invite email.
 * The email link routes back to /accept-invite?token=... where the invitee
 * confirms, sets a password, and gets the pre-configured role.
 */
export const createInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inviteSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    // Guard: only super_admin may create admin/super_admin invites.
    if (data.role === "admin" || data.role === "super_admin") {
      const { data: isSuper, error: sErr } = await context.supabase.rpc(
        "has_role",
        { _user_id: context.userId, _role: "super_admin" },
      );
      if (sErr) throw new Error(sErr.message);
      if (!isSuper)
        throw new Error("Only super_admin may invite admins.");
    }

    // Insert invite row (RLS ensures caller is at-least-admin).
    const { data: inv, error: insErr } = await context.supabase
      .from("invites")
      .insert({
        email: data.email,
        role: data.role,
        invited_by: context.userId,
      })
      .select("id, token, email, role, expires_at")
      .single();
    if (insErr) throw new Error(insErr.message);

    // Send Supabase invite email pointing at our set-password page.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const origin =
      process.env.PUBLIC_SITE_URL ||
      process.env.SITE_URL ||
      "https://id-preview--919d4ec9-38ae-4e16-8309-ffd6390b7b2d.lovable.app";
    const redirectTo = `${origin}/accept-invite?token=${inv.token}`;

    const { error: mailErr } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      data.email,
      { redirectTo },
    );
    // If user already exists, Supabase returns an error but we still keep the invite row.
    if (mailErr && !/already/i.test(mailErr.message)) {
      // Roll back the invite row so it doesn't linger.
      await context.supabase.from("invites").delete().eq("id", inv.id);
      throw new Error(mailErr.message);
    }

    return {
      ok: true,
      id: inv.id,
      email: inv.email,
      role: inv.role,
      expiresAt: inv.expires_at,
      alreadyRegistered: Boolean(mailErr),
    };
  });

export const listInvites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("invites")
      .select("id, email, role, status, expires_at, accepted_at, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const revokeInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("invites")
      .update({ status: "revoked" })
      .eq("id", data.id)
      .eq("status", "pending");
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const resendInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: inv, error } = await context.supabase
      .from("invites")
      .select("email, token, status")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    if (inv.status !== "pending") throw new Error("Invite is no longer pending.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const origin =
      process.env.PUBLIC_SITE_URL ||
      process.env.SITE_URL ||
      "https://id-preview--919d4ec9-38ae-4e16-8309-ffd6390b7b2d.lovable.app";
    const redirectTo = `${origin}/accept-invite?token=${inv.token}`;
    const { error: mailErr } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(inv.email, { redirectTo });
    if (mailErr && !/already/i.test(mailErr.message)) throw new Error(mailErr.message);

    // Extend expiry another 7 days.
    await context.supabase
      .from("invites")
      .update({ expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString() })
      .eq("id", data.id);
    return { ok: true };
  });

// Legacy alias — some routes may still import inviteUser.
export const inviteUser = createInvite;
