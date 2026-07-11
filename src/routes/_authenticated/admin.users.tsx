import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "motion/react";
import {
  Loader2,
  Shield,
  ShieldCheck,
  Pencil,
  Eye,
  Send,
  UserPlus,
  ArrowLeft,
  Crown,
  Trash2,
  RefreshCw,
  Mail,
  Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useIsSuperAdmin } from "@/hooks/use-roles";
import {
  createInvite,
  listInvites,
  revokeInvite,
  resendInvite,
} from "@/lib/rbac.functions";
import { notify } from "@/lib/notify";
import { AnimatedNumber } from "@/components/common/AnimatedNumber";
import { SuccessCheck } from "@/components/common/SuccessCheck";

type AppRole = "super_admin" | "admin" | "editor" | "viewer";

interface UserRow {
  user_id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: AppRole[];
}

interface InviteRow {
  id: string;
  email: string;
  role: AppRole;
  status: "pending" | "accepted" | "revoked";
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

const ALL_ROLES: { key: AppRole; label: string; icon: typeof Shield; desc: string }[] = [
  { key: "super_admin", label: "Super", icon: Crown, desc: "Manage admins + everything" },
  { key: "admin", label: "Admin", icon: ShieldCheck, desc: "Full access + invites" },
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
  const { isSuperAdmin } = useIsSuperAdmin();
  const invite = useServerFn(createInvite);
  const list = useServerFn(listInvites);
  const revokeI = useServerFn(revokeInvite);
  const resendI = useServerFn(resendInvite);

  const grantableRoles = ALL_ROLES.filter(
    (r) => isSuperAdmin || (r.key !== "super_admin" && r.key !== "admin"),
  );

  const usersQ = useQuery({
    queryKey: ["admin", "users-with-roles"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_users_with_roles");
      if (error) throw error;
      return (data ?? []) as UserRow[];
    },
    staleTime: 15_000,
  });

  const invitesQ = useQuery({
    queryKey: ["admin", "invites"],
    queryFn: () => list() as Promise<InviteRow[]>,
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
      notify.success("Role granted");
    },
    onError: (e: Error) => notify.error(e.message),
  });

  const revokeRole = useMutation({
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
      notify.success("Role revoked");
    },
    onError: (e: Error) => notify.error(e.message),
  });

  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AppRole>("editor");
  const [justSent, setJustSent] = useState(false);
  const inviting = useMutation({
    mutationFn: async () => invite({ data: { email, role: inviteRole } }),
    onSuccess: (res: { email: string }) => {
      qc.invalidateQueries({ queryKey: ["admin", "invites"] });
      qc.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      notify.success("Invitation sent", res.email);
      setEmail("");
      setJustSent(true);
      setTimeout(() => setJustSent(false), 1200);
    },
    onError: (e: Error) => notify.error(e.message),
  });

  const revoking = useMutation({
    mutationFn: async (id: string) => revokeI({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "invites"] });
      notify.success("Invitation revoked");
    },
    onError: (e: Error) => notify.error(e.message),
  });

  const resending = useMutation({
    mutationFn: async (id: string) => resendI({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "invites"] });
      notify.success("Invitation resent");
    },
    onError: (e: Error) => notify.error(e.message),
  });

  const users = usersQ.data ?? [];
  const invites = invitesQ.data ?? [];
  const pendingCount = invites.filter((i) => i.status === "pending").length;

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
            Invite people, assign roles, and audit every change.
          </p>
        </div>
        <Link
          to="/admin/audit"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-canvas px-4 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          View audit log →
        </Link>
      </header>

      {/* Stat strip */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Active users" value={users.length} icon={UserPlus} />
        <StatCard label="Pending invites" value={pendingCount} icon={Mail} />
        <StatCard
          label="Admins"
          value={users.filter((u) => u.roles.includes("admin") || u.roles.includes("super_admin")).length}
          icon={ShieldCheck}
        />
      </div>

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
              {grantableRoles.map((r) => (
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
            <AnimatePresence mode="wait" initial={false}>
              {justSent ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex items-center gap-2"
                >
                  <SuccessCheck /> Sent
                </motion.span>
              ) : inviting.isPending ? (
                <motion.span key="loading" className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                </motion.span>
              ) : (
                <motion.span key="idle" className="inline-flex items-center gap-2">
                  <Send className="h-4 w-4" aria-hidden="true" /> Send invite
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          The invitee receives an email; they set a password, and the role is granted on activation.
        </p>
      </form>

      {/* Pending invites */}
      {invites.length > 0 && (
        <section className="mt-8">
          <h2 className="font-editorial text-lg">Invitations</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-border/60 bg-canvas">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {invites.map((inv) => (
                    <motion.tr
                      key={inv.id}
                      layout
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="border-t border-border/40 align-middle"
                    >
                      <td className="px-4 py-3 font-medium">{inv.email}</td>
                      <td className="px-4 py-3 text-xs uppercase tracking-wider text-muted-foreground">
                        {inv.role}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={inv.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {new Date(inv.expires_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {inv.status === "pending" ? (
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => resending.mutate(inv.id)}
                              disabled={resending.isPending}
                              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                            >
                              <RefreshCw className="h-3 w-3" aria-hidden="true" /> Resend
                            </button>
                            <button
                              type="button"
                              onClick={() => revoking.mutate(inv.id)}
                              disabled={revoking.isPending}
                              className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/5 px-2.5 py-1 text-[11px] text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" /> Revoke
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">—</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Role legend */}
      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        {ALL_ROLES.map((r) => (
          <div key={r.key} className="rounded-2xl border border-border/60 bg-canvas p-3">
            <div className="flex items-center gap-2">
              <r.icon className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium capitalize">{r.label}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="mt-6">
        <h2 className="font-editorial text-lg">Users</h2>
        {usersQ.isLoading ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading users…
          </p>
        ) : usersQ.isError ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            Could not load users. Only admins can view this list.
          </p>
        ) : (
          <div className="mt-3 overflow-hidden rounded-2xl border border-border/60 bg-canvas">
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
                  {users.map((u) => (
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
                          {ALL_ROLES.map((r) => {
                            const has = u.roles.includes(r.key);
                            const canToggle =
                              isSuperAdmin ||
                              (r.key !== "super_admin" && r.key !== "admin");
                            const busy =
                              (assign.isPending &&
                                assign.variables?.userId === u.user_id &&
                                assign.variables.role === r.key) ||
                              (revokeRole.isPending &&
                                revokeRole.variables?.userId === u.user_id &&
                                revokeRole.variables.role === r.key);
                            return (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() =>
                                  has
                                    ? revokeRole.mutate({ userId: u.user_id, role: r.key })
                                    : assign.mutate({ userId: u.user_id, role: r.key })
                                }
                                disabled={busy || !canToggle}
                                aria-pressed={has}
                                aria-label={`${has ? "Revoke" : "Grant"} ${r.label} for ${u.email}`}
                                title={
                                  !canToggle
                                    ? "Only super_admin can toggle this role"
                                    : undefined
                                }
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-wider transition ${
                                  has
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                                } ${busy || !canToggle ? "opacity-60" : ""}`}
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
            {users.length === 0 && (
              <p className="p-6 text-center text-sm text-muted-foreground">
                No users yet. Invite one above.
              </p>
            )}
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <UserPlus className="h-3 w-3" aria-hidden="true" />
        The last super_admin cannot be revoked — grant super_admin to someone else first.
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Shield;
}) {
  return (
    <motion.div
      layout
      className="rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
      </div>
      <div className="mt-1 font-editorial text-3xl tabular-nums">
        <AnimatedNumber value={value} />
      </div>
    </motion.div>
  );
}

function StatusPill({ status }: { status: InviteRow["status"] }) {
  const styles: Record<InviteRow["status"], string> = {
    pending: "bg-amber-500/10 text-amber-700 border-amber-500/30",
    accepted: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
    revoked: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}
