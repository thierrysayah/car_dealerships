import { cookies } from "next/headers";
import type {
  DealerRole,
  DealerStatus,
  PublicationPolicy,
  VerificationStatus,
} from "@/types/enums";
import { getCurrentProfile } from "@/lib/permissions";
import { createServerSupabase } from "@/lib/supabase/server";

/*
  Resolves which dealerships the signed-in user can manage (spec §5). A dealer
  member sees the dealers they belong to; a PLATFORM ADMIN/MODERATOR sees ALL
  active dealers — current and future — so they can manage any dealership without
  a per-dealer membership row (spec §17).
*/

export const ACTIVE_DEALER_COOKIE = "sayarat_active_dealer";

export interface DealerMembership {
  dealerId: string;
  dealerName: string;
  dealerSlug: string;
  role: DealerRole;
  publicationPolicy: PublicationPolicy;
  verificationStatus: VerificationStatus;
  dealerStatus: DealerStatus;
}

const ROLE_RANK: Record<DealerRole, number> = { owner: 4, admin: 3, editor: 2, viewer: 1 };

export function hasDealerRole(m: DealerMembership, min: DealerRole): boolean {
  return ROLE_RANK[m.role] >= ROLE_RANK[min];
}

const PLATFORM_STAFF_ROLES = ["platform_admin", "platform_moderator"];

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getMyDealerMemberships(): Promise<DealerMembership[]> {
  const user = await getCurrentProfile();
  if (!user) return [];
  const supabase = await createServerSupabase();
  if (!supabase) return [];

  // Platform staff manage every active dealership (current and future).
  if (PLATFORM_STAFF_ROLES.includes(user.platformRole)) {
    const { data, error } = await supabase
      .from("dealers")
      .select("id, name, slug, listing_publication_policy, verification_status, status")
      .eq("status", "active")
      .order("name");
    if (error) throw new Error(`Failed to load dealers: ${error.message}`);
    return (data ?? []).map((d: any) => ({
      dealerId: d.id,
      dealerName: d.name,
      dealerSlug: d.slug,
      role: "admin" as DealerRole,
      publicationPolicy: d.listing_publication_policy,
      verificationStatus: d.verification_status,
      dealerStatus: d.status,
    }));
  }

  const { data, error } = await supabase
    .from("dealer_members")
    .select(
      "role, status, dealer:dealer_id(id, name, slug, listing_publication_policy, verification_status, status)",
    )
    .eq("profile_id", user.profileId)
    .eq("status", "active");
  if (error) throw new Error(`Failed to load memberships: ${error.message}`);

  return (data ?? [])
    .filter((m: any) => m.dealer)
    .map((m: any) => ({
      dealerId: m.dealer.id,
      dealerName: m.dealer.name,
      dealerSlug: m.dealer.slug,
      role: m.role,
      publicationPolicy: m.dealer.listing_publication_policy,
      verificationStatus: m.dealer.verification_status,
      dealerStatus: m.dealer.status,
    }));
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * The dealership the dashboard acts on. Honours the active-dealer cookie set by the
 * switcher; otherwise the first available dealership.
 */
export async function getActiveDealerMembership(): Promise<DealerMembership | null> {
  const memberships = await getMyDealerMemberships();
  if (memberships.length === 0) return null;
  const selected = (await cookies()).get(ACTIVE_DEALER_COOKIE)?.value;
  return memberships.find((m) => m.dealerId === selected) ?? memberships[0];
}
