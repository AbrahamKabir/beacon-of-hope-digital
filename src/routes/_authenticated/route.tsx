import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

// Integration-style protected layout. Any route placed under
// `src/routes/_authenticated/` requires a signed-in user; otherwise the visitor
// is redirected to /auth with the intended destination preserved.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({
        to: "/auth",
        search: {
          redirect: location.href,
          message: "Please sign in to access the editor area.",
        },
      });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
