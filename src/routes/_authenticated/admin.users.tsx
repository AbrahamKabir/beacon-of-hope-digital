import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Shield, ShieldCheck, Pencil, Eye, Send, UserPlus, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/use-roles";
import { inviteUser } from "@/lib/rbac.functions";

type AppRole = "admin" | "editor" | "viewer";

interface UserRow {
  user_id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: AppRole[];
}

const ROLES: { key: AppRole; label: string; icon: typeof Shield; desc: string }[] = [
  { key: "admin", label: "Admin", icon: ShieldCheck, desc: "Full access + user management" },
  { key: "editor", label: "Editor", icon: Pencil, desc: "Edit CMS content" },
  { key: "viewer", label: "Viewer", icon: Eye, desc: "Read-only preview access" },
];

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({
    meta: [
      { title: "User roles — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: UsersAdmin,
});

function UsersAdmin() {
  const { isAdmin, loading: roleLoading } = useIsAdmin();

  if (roleLoading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking permissions…
      </p>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6">
        <h1 className="font-editorial text-2xl">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only admins can manage user roles. Ask an existing admin to grant you access.
        </p>
        <Link
          to="/admin"
          className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Back to dashboard
        </Link>
      </div>
    );
  }

  return <UsersTable />;
}

function UsersTable() {
  const qc = useQueryClient();
  const invite = useServerFn(inviteUser);

  const query = useQuery({
    queryKey: ["admin", "users-with-roles"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_users_with_roles");
      if (error) throw error;
      return (data ?? []) as UserRow[];
    },
    staleTime: 15_000,
  });

  const assign = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.rpc("admin_assign_role", {
        _target: userId,
        _role: role,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit-log"] });
      toast.success("Role granted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const revoke = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.rpc("admin_revoke_role", {
        _target: userId,
        _role: role,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit-log"] });
      toast.success("Role revoked");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AppRole>("editor");
  const inviting = useMutation({
    mutationFn: async () => invite({ data: { email, role: inviteRole } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit-log"] });
      toast.success(`Invitation sent to ${email}`);
      setEmail("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <p className="text-xs uppercase tracking-[0.22em] text-primary font-medium">
              Access control
            </p>
          </div>
          <h1 className="mt-2 font-editorial text-3xl">User roles</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Assign or revoke roles. Every change is written to the audit log.
          </p>
        </div>
        <Link
          to="/admin/audit"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-canvas px-4 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          View audit log →
        </Link>
      </header>

      {/* Invite form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email.trim()) return;
          inviting.mutate();
        }}
        className="mt-8 rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <label htmlFor="invite-email" className="text-xs uppercase tracking-wider text-muted-foreground">
              Invite by email
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@example.org"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="invite-role" className="text-xs uppercase tracking-wider text-muted-foreground">
              Role
            </label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as AppRole)}
              className="mt-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              {ROLES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={inviting.isPending || !email.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {inviting.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            Send invite
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          An invitation email is sent; the role is applied automatically once the user accepts.
        </p>
      </form>

      {/* Role legend */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <div key={r.key} className="rounded-2xl border border-border/60 bg-canvas p-3">
            <div className="flex items-center gap-2">
              <r.icon className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">{r.label}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="mt-6">
        {query.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading users…
          </p>
        ) : query.isError ? (
          <p className="text-sm text-destructive" role="alert">
            Could not load users. Only admins can view this list.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-canvas">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Last sign-in</th>
                  <th className="px-4 py-3">Roles</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {(query.data ?? []).map((u) => (
                    <motion.tr
                      key={u.user_id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="border-t border-border/40 align-middle"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{u.email}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">
                          {u.user_id.slice(0, 8)}…
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {u.last_sign_in_at
                          ? new Date(u.last_sign_in_at).toLocaleString()
                          : "Never"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ROLES.map((r) => {
                            const has = u.roles.includes(r.key);
                            const busy =
                              (assign.isPending &&
                                assign.variables?.userId === u.user_id &&
                                assign.variables.role === r.key) ||
                              (revoke.isPending &&
                                revoke.variables?.userId === u.user_id &&
                                revoke.variables.role === r.key);
                            return (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() =>
                                  has
                                    ? revoke.mutate({ userId: u.user_id, role: r.key })
                                    : assign.mutate({ userId: u.user_id, role: r.key })
                                }
                                disabled={busy}
                                aria-pressed={has}
                                aria-label={`${has ? "Revoke" : "Grant"} ${r.label} for ${u.email}`}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-wider transition ${
                                  has
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                                } ${busy ? "opacity-60" : ""}`}
                              >
                                {busy ? (
                                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                ) : (
                                  <r.icon className="h-3 w-3" aria-hidden="true" />
                                )}
                                {r.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {(query.data ?? []).length === 0 && (
              <p className="p-6 text-center text-sm text-muted-foreground">
                No users yet. Invite one above.
              </p>
            )}
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <UserPlus className="h-3 w-3" aria-hidden="true" />
        The last admin cannot be revoked — grant admin to someone else first.
      </p>
    </div>
  );
}
