import { createFileRoute, Outlet } from "@tanstack/react-router";
import { RoleGate } from "@/components/admin/RoleGate";

export const Route = createFileRoute("/_authenticated/admin/preview")({
  head: () => ({
    meta: [
      { title: "Draft preview — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <Outlet />
    </RoleGate>
  ),
});
