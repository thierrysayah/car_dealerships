import type { PlatformRole } from "@/types/enums";

/*
  Where a user lands after signing in when no explicit `next` is given.
  One login for everyone (spec §5); the destination is chosen by role.
*/
export function dashboardPathForRole(role: PlatformRole | null | undefined): string {
  switch (role) {
    case "platform_admin":
    case "platform_moderator":
      // TODO: route to /admin once the admin area (Phase 4/5) exists.
      return "/dashboard/dealer";
    case "dealer_admin":
    case "dealer_member":
      return "/dashboard/dealer";
    case "private_seller":
    default:
      return "/dashboard/seller";
  }
}
