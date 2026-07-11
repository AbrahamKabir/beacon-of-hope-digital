import { Link } from "@tanstack/react-router";
import { Loader2, ShieldOff } from "lucide-react";
import { useMyRoles, type AppRole } from "@/hooks/use-roles";

/**
 * Client-side defense-in-depth gate for admin editor and preview surfaces.
 * The durable enforcement layer is Supabase RLS + SECURITY DEFINER RPCs;
 * this guard just prevents unauthorized users from seeing draft content or
 * hitting publish toggles they can't actually persist.
 *
 * Usage:
 *   <RoleGate allow={["admin", "editor"]}><Editor /></RoleGate>
 */
export function RoleGate({
  allow,
  children,
  label = "editor",
}: {
  allow: AppRole[];
  children: React.ReactNode;
  label?: string;
}) {
  const q = useMyRoles();
  if (q.isLoading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking access…
      </p>
    );
  }
  const roles = q.data ?? [];
  // super_admin implicitly satisfies any admin/editor/viewer requirement.
  const ok =
    roles.includes("super_admin") || roles.some((r) => allow.includes(r));
  if (!ok) {
    return (
      <div
        role="alert"
        aria-live="polite"
        data-testid="role-gate-denied"
        className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6"
      >
        <div className="flex items-center gap-2">
          <ShieldOff className="h-5 w-5 text-destructive" aria-hidden="true" />
          <h1 className="font-editorial text-2xl">{label} access required</h1>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account doesn't have permission to view this page. Ask an admin to grant
          you the <strong>{allow.join(" or ")}</strong> role.
        </p>
        <Link
          to="/admin"
          className="mt-4 inline-flex text-sm text-primary hover:underline"
        >
          ← Back to dashboard
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
