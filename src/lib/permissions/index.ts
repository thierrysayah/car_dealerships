import type { DealerRole, PlatformRole } from "@/types/enums";
import { createServerSupabase } from "@/lib/supabase/server";

/*
  Server-side authorization helpers (spec §8, §29). Every mutation calls these
  before touching data — the UI never decides access on its own. RLS is the
  second line of defence; these give clear errors and typed guarantees in code.
*/

export class AuthorizationError extends Error {
  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export interface CurrentUser {
  profileId: string;
  authUserId: string;
  platformRole: PlatformRole;
  email: string | null;
}

/** The signed-in user's profile, or null if not authenticated / not configured. */
export async function getCurrentProfile(): Promise<CurrentUser | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, auth_user_id, platform_role, email")
    .eq("auth_user_id", user.id)
    .single();

  if (!profile) return null;
  return {
    profileId: profile.id,
    authUserId: profile.auth_user_id,
    platformRole: profile.platform_role,
    email: profile.email,
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentProfile();
  if (!user) throw new AuthorizationError("You must be signed in.");
  return user;
}

const PLATFORM_STAFF: PlatformRole[] = ["platform_admin", "platform_moderator"];

export async function requirePlatformStaff(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!PLATFORM_STAFF.includes(user.platformRole)) throw new AuthorizationError();
  return user;
}

export async function requirePlatformAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.platformRole !== "platform_admin") throw new AuthorizationError();
  return user;
}

const DEALER_ROLE_RANK: Record<DealerRole, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  viewer: 1,
};

/**
 * Assert the current user has at least `minRole` in `dealerId` (or is platform
 * staff). Returns the user. Throws AuthorizationError otherwise.
 */
export async function assertDealerMembership(
  dealerId: string,
  minRole: DealerRole = "viewer",
): Promise<CurrentUser> {
  const user = await requireUser();
  if (PLATFORM_STAFF.includes(user.platformRole)) return user;

  const supabase = await createServerSupabase();
  if (!supabase) throw new AuthorizationError();

  const { data: membership } = await supabase
    .from("dealer_members")
    .select("role, status")
    .eq("dealer_id", dealerId)
    .eq("profile_id", user.profileId)
    .eq("status", "active")
    .single();

  if (
    !membership ||
    DEALER_ROLE_RANK[membership.role as DealerRole] < DEALER_ROLE_RANK[minRole]
  ) {
    throw new AuthorizationError();
  }
  return user;
}
