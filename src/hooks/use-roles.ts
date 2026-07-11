import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "super_admin" | "admin" | "editor" | "viewer";

/**
 * Fetches the current user's roles via the `my_roles()` SECURITY DEFINER RPC.
 * Cached across the session; invalidated on sign in/out by the root
 * onAuthStateChange listener.
 */
export function useMyRoles() {
  return useQuery({
    queryKey: ["auth", "my-roles"],
    queryFn: async (): Promise<AppRole[]> => {
      const { data, error } = await supabase.rpc("my_roles");
      if (error) throw error;
      return (data ?? []) as AppRole[];
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
}

export function useIsSuperAdmin() {
  const q = useMyRoles();
  return { isSuperAdmin: (q.data ?? []).includes("super_admin"), loading: q.isLoading };
}

export function useIsAdmin() {
  const q = useMyRoles();
  const roles = q.data ?? [];
  return {
    isAdmin: roles.includes("super_admin") || roles.includes("admin"),
    loading: q.isLoading,
  };
}

export function useIsEditor() {
  const q = useMyRoles();
  const roles = q.data ?? [];
  return {
    isEditor:
      roles.includes("super_admin") ||
      roles.includes("admin") ||
      roles.includes("editor"),
    loading: q.isLoading,
  };
}
