"use server";

import { revalidatePath } from "next/cache";
import { assertDealerMembership } from "@/lib/permissions";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  resolveDealerPublicationAction,
  type PublicationIntent,
} from "@/lib/dealer-policies";
import type { PublicationPolicy } from "@/types/enums";
import { listingInputSchema } from "@/features/vehicles/schema";
import {
  createDealerVehicle,
  updateDealerVehicle,
  applyDealerPublication,
} from "@/repositories/dealer-inventory";

/*
  Dealer inventory actions. Every action verifies the caller's dealer membership,
  and publish/submit run the CENTRALIZED publication-policy service on the server —
  the browser can never force a listing active to bypass moderation (spec §14, §29).
*/

export interface DealerSaveResult {
  ok: boolean;
  id?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function saveDealerVehicle(
  dealerId: string,
  prevId: string | null,
  values: unknown,
): Promise<DealerSaveResult> {
  let user;
  try {
    user = await assertDealerMembership(dealerId, "editor");
  } catch {
    return { ok: false, error: "You don't have permission to edit this inventory." };
  }

  const parsed = listingInputSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, fieldErrors };
  }

  try {
    if (prevId) {
      await updateDealerVehicle(dealerId, prevId, user.profileId, parsed.data);
      revalidatePath("/dashboard/dealer/inventory");
      return { ok: true, id: prevId };
    }
    if (!parsed.data.makeId || !parsed.data.modelId || !parsed.data.year) {
      return { ok: false, error: "Add the make, model and year first." };
    }
    const created = await createDealerVehicle(dealerId, user.profileId, parsed.data);
    revalidatePath("/dashboard/dealer/inventory");
    return { ok: true, id: created.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not save." };
  }
}

async function dealerPolicy(dealerId: string): Promise<PublicationPolicy> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  const { data } = await supabase
    .from("dealers")
    .select("listing_publication_policy")
    .eq("id", dealerId)
    .single();
  return (data?.listing_publication_policy ?? "moderate_dealer_submissions") as PublicationPolicy;
}

/** Required before a dealer listing can be published or submitted (spec §14). */
async function assertPublishable(dealerId: string, vehicleId: string): Promise<void> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  const { data: v } = await supabase
    .from("vehicles")
    .select("make_id, model_id, year, price_minor, mileage, branch_id")
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId)
    .maybeSingle();
  if (!v) throw new Error("Vehicle not found.");
  const missing: string[] = [];
  if (!v.make_id || !v.model_id) missing.push("make/model");
  if (!v.year) missing.push("year");
  if (v.price_minor == null) missing.push("price");
  if (v.mileage == null) missing.push("mileage");
  if (!v.branch_id) missing.push("branch");
  if (missing.length) throw new Error(`Add ${missing.join(", ")} before publishing.`);

  const { count } = await supabase
    .from("vehicle_images")
    .select("id", { count: "exact", head: true })
    .eq("vehicle_id", vehicleId);
  if ((count ?? 0) === 0) throw new Error("Add at least one photo before publishing.");
}

async function runPublication(
  dealerId: string,
  vehicleId: string,
  intent: PublicationIntent,
): Promise<DealerSaveResult> {
  let user;
  try {
    user = await assertDealerMembership(dealerId, "editor");
  } catch {
    return { ok: false, error: "You don't have permission." };
  }
  try {
    await assertPublishable(dealerId, vehicleId);
    const policy = await dealerPolicy(dealerId);
    const action = resolveDealerPublicationAction({ policy, actor: "dealer_user", intent });
    await applyDealerPublication(dealerId, vehicleId, user.profileId, {
      status: action.status,
      moderationStatus: action.moderationStatus,
      publicationSource: action.publicationSource,
      publishes: action.publishes,
    });
    revalidatePath("/dashboard/dealer/inventory");
    return { ok: true, id: vehicleId };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not publish." };
  }
}

export async function publishDealerVehicle(dealerId: string, vehicleId: string) {
  return runPublication(dealerId, vehicleId, "publish");
}

export async function submitDealerVehicle(dealerId: string, vehicleId: string) {
  return runPublication(dealerId, vehicleId, "submit_for_review");
}

/** Mark a dealer's listing as sold. Removes it from public search; keeps it accessible by direct URL (spec §9). */
export async function markDealerVehicleSold(
  dealerId: string,
  vehicleId: string,
): Promise<DealerSaveResult> {
  try {
    await assertDealerMembership(dealerId, "editor");
  } catch {
    return { ok: false, error: "You don't have permission." };
  }
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Not configured." };

  const { error } = await supabase
    .from("vehicles")
    .update({ status: "sold", sold_at: new Date().toISOString() })
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/dealer/inventory");
  return { ok: true, id: vehicleId };
}

/** Soft-delete a dealer's listing (spec §6 — soft deletion where appropriate). */
export async function removeDealerVehicle(
  dealerId: string,
  vehicleId: string,
): Promise<DealerSaveResult> {
  try {
    await assertDealerMembership(dealerId, "editor");
  } catch {
    return { ok: false, error: "You don't have permission." };
  }
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Not configured." };

  const { error } = await supabase
    .from("vehicles")
    .update({ status: "archived", deleted_at: new Date().toISOString() })
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/dealer/inventory");
  return { ok: true, id: vehicleId };
}
