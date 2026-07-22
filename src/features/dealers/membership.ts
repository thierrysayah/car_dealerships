import type {
  DealerRole,
  DealerStatus,
  PublicationPolicy,
  VerificationStatus,
} from "@/types/enums";
import { getCurrentProfile } from "@/lib/permissions";
import { createServerSupabase } from "@/lib/supabase/server";

/*
  Resolves which dealerships the signed-in user belongs to (spec §5 — a user may
  belong to multiple dealers via the membership table). The dealer dashboard uses
  the active membership; a selector can be layered on later for multi-dealer users.
*/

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

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getMyDealerMemberships(): Promise<DealerMembership[]> {
  const user = await getCurrentProfile();
  if (!user) return [];
  const supabase = await createServerSupabase();
  if (!supabase) return [];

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

/** The dealer the dashboard should act on (first active membership for now). */
export async function getActiveDealerMembership(): Promise<DealerMembership | null> {
  const memberships = await getMyDealerMemberships();
  return memberships[0] ?? null;
}
