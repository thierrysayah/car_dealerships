import type {
  Currency,
  ModerationStatus,
  VehicleStatus,
} from "@/types/enums";
import { createServerSupabase } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";
import type { ListingInput } from "@/features/vehicles/schema";

/*
  Dealer inventory data access. Scoped to a single dealer_id and run as the
  signed-in dealer member (RLS enforces per-dealer isolation). Covers every
  status (drafts, pending, active, sold, …) for management views.
*/

export interface DealerVehicle {
  id: string;
  listingReference: string;
  slug: string;
  make: string | null;
  model: string | null;
  trim: string | null;
  year: number | null;
  priceMinor: number | null;
  currency: Currency;
  status: VehicleStatus;
  moderationStatus: ModerationStatus;
  city: string | null;
  branchId: string | null;
  branchName: string | null;
  primaryImageUrl: string | null;
  imageCount: number;
  createdAt: string;
}

const COLUMNS =
  "id, listing_reference, slug, trim, year, price_minor, currency, status, moderation_status, city, branch_id, created_at, make:make_id(name), model:model_id(name), branch:branch_id(name), images:vehicle_images(image_url, is_primary)";

/* eslint-disable @typescript-eslint/no-explicit-any */
function map(row: any): DealerVehicle {
  const images = (row.images ?? []) as any[];
  const primary = images.find((i) => i.is_primary) ?? images[0] ?? null;
  return {
    id: row.id,
    listingReference: row.listing_reference,
    slug: row.slug,
    make: row.make?.name ?? null,
    model: row.model?.name ?? null,
    trim: row.trim,
    year: row.year,
    priceMinor: row.price_minor != null ? Number(row.price_minor) : null,
    currency: row.currency,
    status: row.status,
    moderationStatus: row.moderation_status,
    city: row.city,
    branchId: row.branch_id,
    branchName: row.branch?.name ?? null,
    primaryImageUrl: primary?.image_url ?? null,
    imageCount: images.length,
    createdAt: row.created_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function listDealerVehicles(dealerId: string): Promise<DealerVehicle[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("vehicles")
    .select(COLUMNS)
    .eq("dealer_id", dealerId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load inventory: ${error.message}`);
  return (data ?? []).map(map);
}

export interface DealerInventorySummary {
  active: number;
  reserved: number;
  sold: number;
  pendingReview: number;
  changesRequested: number;
  draft: number;
  total: number;
}

export async function getDealerInventorySummary(
  dealerId: string,
): Promise<DealerInventorySummary> {
  const vehicles = await listDealerVehicles(dealerId);
  const by = (s: VehicleStatus) => vehicles.filter((v) => v.status === s).length;
  return {
    active: by("active"),
    reserved: by("reserved"),
    sold: by("sold"),
    pendingReview: by("pending_review"),
    changesRequested: by("changes_requested"),
    draft: by("draft"),
    total: vehicles.length,
  };
}

// --- Writes ---

function toRow(input: ListingInput): Record<string, unknown> {
  const row: Record<string, unknown> = {
    make_id: input.makeId,
    model_id: input.modelId,
    branch_id: input.branchId,
    trim: input.trim ?? null,
    year: input.year ?? null,
    price_minor: input.priceMinor ?? null,
    currency: input.currency ?? undefined,
    negotiable: input.negotiable ?? undefined,
    mileage: input.mileage ?? null,
    mileage_unit: input.mileageUnit ?? undefined,
    transmission: input.transmission ?? null,
    fuel_type: input.fuelType ?? null,
    body_type: input.bodyType ?? null,
    drivetrain: input.drivetrain ?? null,
    engine_size: input.engineSize ?? null,
    cylinders: input.cylinders ?? null,
    exterior_color: input.exteriorColor ?? null,
    interior_color: input.interiorColor ?? null,
    condition: input.condition ?? null,
    description: input.description ?? null,
    city: input.city ?? null,
  };
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
}

/** A branch, if provided, must belong to this dealer (spec §29). */
async function assertBranchBelongs(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>,
  dealerId: string,
  branchId?: string,
): Promise<void> {
  if (!branchId) return;
  const { data } = await supabase
    .from("branches")
    .select("id")
    .eq("id", branchId)
    .eq("dealer_id", dealerId)
    .maybeSingle();
  if (!data) throw new Error("That branch does not belong to this dealership.");
}

async function buildSlug(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>,
  input: ListingInput,
): Promise<string> {
  if (!input.makeId || !input.modelId) return "listing";
  const [{ data: mk }, { data: md }] = await Promise.all([
    supabase.from("vehicle_makes").select("name").eq("id", input.makeId).maybeSingle(),
    supabase.from("vehicle_models").select("name").eq("id", input.modelId).maybeSingle(),
  ]);
  return slugify([mk?.name, md?.name, input.year].filter(Boolean).join(" "));
}

export async function createDealerVehicle(
  dealerId: string,
  profileId: string,
  input: ListingInput,
): Promise<{ id: string }> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  await assertBranchBelongs(supabase, dealerId, input.branchId);
  const slug = await buildSlug(supabase, input);

  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      ...toRow(input),
      seller_type: "dealer",
      dealer_id: dealerId,
      created_by_profile_id: profileId,
      last_modified_by_profile_id: profileId,
      creation_source: "dealer_user",
      status: "draft",
      moderation_status: "not_required",
      payment_status: "not_required",
      slug,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Failed to create vehicle: ${error.message}`);
  return { id: data.id };
}

export async function updateDealerVehicle(
  dealerId: string,
  vehicleId: string,
  profileId: string,
  input: ListingInput,
): Promise<void> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  await assertBranchBelongs(supabase, dealerId, input.branchId);

  const row = toRow(input);
  row.last_modified_by_profile_id = profileId;
  if (input.makeId && input.modelId) row.slug = await buildSlug(supabase, input);

  const { error } = await supabase
    .from("vehicles")
    .update(row)
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId);
  if (error) throw new Error(`Failed to update vehicle: ${error.message}`);
}

export async function getDealerVehicleInput(
  dealerId: string,
  vehicleId: string,
): Promise<(ListingInput & { id: string; status: VehicleStatus }) | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    id: data.id,
    status: data.status,
    makeId: data.make_id,
    modelId: data.model_id,
    branchId: data.branch_id ?? undefined,
    trim: data.trim ?? undefined,
    year: data.year ?? undefined,
    priceMinor: data.price_minor != null ? Number(data.price_minor) : undefined,
    currency: data.currency ?? undefined,
    negotiable: data.negotiable ?? undefined,
    mileage: data.mileage ?? undefined,
    mileageUnit: data.mileage_unit ?? undefined,
    transmission: data.transmission ?? undefined,
    fuelType: data.fuel_type ?? undefined,
    bodyType: data.body_type ?? undefined,
    drivetrain: data.drivetrain ?? undefined,
    engineSize: data.engine_size ?? undefined,
    cylinders: data.cylinders ?? undefined,
    exteriorColor: data.exterior_color ?? undefined,
    interiorColor: data.interior_color ?? undefined,
    condition: data.condition ?? undefined,
    description: data.description ?? undefined,
    city: data.city ?? undefined,
  };
}

/** Server-applied publication result — set by the policy service, not the browser. */
export async function applyDealerPublication(
  dealerId: string,
  vehicleId: string,
  profileId: string,
  next: {
    status: VehicleStatus;
    moderationStatus: ModerationStatus;
    publicationSource: string | null;
    publishes: boolean;
  },
): Promise<void> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  const update: Record<string, unknown> = {
    status: next.status,
    moderation_status: next.moderationStatus,
    publication_source: next.publicationSource,
    last_modified_by_profile_id: profileId,
  };
  if (next.publishes) {
    update.published_by_profile_id = profileId;
    update.published_at = new Date().toISOString();
  }
  const { error } = await supabase
    .from("vehicles")
    .update(update)
    .eq("id", vehicleId)
    .eq("dealer_id", dealerId);
  if (error) throw new Error(`Failed to update publication: ${error.message}`);
}
