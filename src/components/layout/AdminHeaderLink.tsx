import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/hooks/use-session";
import { useMyRoles } from "@/hooks/use-roles";
import { supabase } from "@/integrations/supabase/client";
import { notify } from "@/lib/notify";

/**
 * Signed-in affordance rendered next to primary nav.
 * - When a signed-in user has any role, shows an "Admin" link into /admin.
 * - Signed-in users always get a sign-out button.
 */
export function AdminHeaderLink({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const { session, loading } = useSession();
  const rolesQ = useMyRoles();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (loading || !session) return null;

  const roles = rolesQ.data ?? [];
  const canAccessAdmin =
    roles.includes("super_admin") ||
    roles.includes("admin") ||
    roles.includes("editor");

  async function handleSignOut() {
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      notify.success("Signed out");
      navigate({ to: "/auth", replace: true });
    } catch (err) {
      notify.error("Sign out failed", err instanceof Error ? err.message : undefined);
    }
  }

  if (variant === "mobile") {
    return (
      <div className="flex flex-col gap-2">
        {canAccessAdmin ? (
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-canvas px-4 py-2 text-sm font-medium text-foreground hover:bg-alabaster"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Admin dashboard
          </Link>
        ) : null}
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-canvas px-4 py-2 text-sm font-medium text-foreground hover:bg-alabaster"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center gap-1">
      {canAccessAdmin ? (
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-canvas/60 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-alabaster"
          aria-label="Admin dashboard"
        >
          <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Admin</span>
        </Link>
      ) : null}
      <button
        type="button"
        onClick={handleSignOut}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-canvas/60 text-foreground hover:bg-alabaster"
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
