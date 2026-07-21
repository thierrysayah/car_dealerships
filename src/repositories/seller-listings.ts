import type {
  Currency,
  ModerationStatus,
  VehiclePaymentStatus,
  VehicleStatus,
} from "@/types/enums";
import { createServerSupabase } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";
import type { ListingInput } from "@/features/vehicles/schema";

/*
  Private-seller listing data access. Runs as the authenticated user, so RLS
  guarantees a seller only ever touches their own rows; we also scope every
  query by seller_profile_id defensively. Sensitive server-only concerns
  (payment_status, moderation) are set here, never from the browser.
*/

export interface SellerListing {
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
  paymentStatus: VehiclePaymentStatus;
  city: string | null;
  expiresAt: string | null;
  rejectedReason: string | null;
  moderationNotes: string | null;
  createdAt: string;
  primaryImageUrl: string | null;
  imageCount: number;
}

/** Statuses a seller may still edit. */
export const EDITABLE_STATUSES: VehicleStatus[] = ["draft", "changes_requested"];

const SUPABASE_REQUIRED = "Supabase must be configured to manage listings.";

/* Map camelCase input to snake_case DB columns. */
function toRow(input: ListingInput): Record<string, unknown> {
  return {
    make_id: input.makeId,
    model_id: input.modelId,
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
    number_of_owners: input.numberOfOwners ?? null,
    ownership_status: input.ownershipStatus ?? null,
    accident_history: input.accidentHistory ?? null,
    service_history: input.serviceHistory ?? null,
    registration_location: input.registrationLocation ?? null,
    description: input.description ?? null,
    city: input.city ?? null,
  };
}

/** Strip undefined so partial draft updates don't overwrite existing values with null-by-accident. */
function pruneUndefined(row: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
}

async function buildSlug(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>,
  makeId?: string,
  modelId?: string,
  year?: number,
): Promise<string> {
  if (!makeId || !modelId) return "listing";
  const [{ data: mk }, { data: md }] = await Promise.all([
    supabase.from("vehicle_makes").select("name").eq("id", makeId).maybeSingle(),
    supabase.from("vehicle_models").select("name").eq("id", modelId).maybeSingle(),
  ]);
  return slugify([mk?.name, md?.name, year].filter(Boolean).join(" "));
}

export async function createDraftListing(
  profileId: string,
  input: ListingInput,
): Promise<{ id: string; listingReference: string }> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error(SUPABASE_REQUIRED);

  const slug = await buildSlug(supabase, input.makeId, input.modelId, input.year);

  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      ...pruneUndefined(toRow(input)),
      seller_type: "private",
      seller_profile_id: profileId,
      created_by_profile_id: profileId,
      last_modified_by_profile_id: profileId,
      creation_source: "private_seller",
      status: "draft",
      moderation_status: "not_required",
      payment_status: "unpaid",
      slug,
    })
    .select("id, listing_reference")
    .single();

  if (error) throw new Error(`Failed to create listing: ${error.message}`);
  return { id: data.id, listingReference: data.listing_reference };
}

export async function updateDraftListing(
  id: string,
  profileId: string,
  input: ListingInput,
): Promise<void> {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error(SUPABASE_REQUIRED);

  const row = pruneUndefined(toRow(input));
  row.last_modified_by_profile_id = profileId;
  if (input.makeId || input.modelId || input.year) {
    row.slug = await buildSlug(supabase, input.makeId, input.modelId, input.year);
  }

  // RLS + explicit scoping + editable-status guard.
  const { error } = await supabase
    .from("vehicles")
    .update(row)
    .eq("id", id)
    .eq("seller_profile_id", profileId)
    .in("status", EDITABLE_STATUSES);

  if (error) throw new Error(`Failed to update listing: ${error.message}`);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapSellerListing(row: any): SellerListing {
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
    paymentStatus: row.payment_status,
    city: row.city,
    expiresAt: row.expires_at,
    rejectedReason: row.rejected_reason,
    moderationNotes: row.moderation_notes,
    createdAt: row.created_at,
    primaryImageUrl: primary?.image_url ?? null,
    imageCount: images.length,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const LISTING_COLUMNS =
  "id, listing_reference, slug, trim, year, price_minor, currency, status, moderation_status, payment_status, city, expires_at, rejected_reason, moderation_notes, created_at, make:make_id(name), model:model_id(name), images:vehicle_images(image_url, is_primary)";

export async function listOwnListings(profileId: string): Promise<SellerListing[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("vehicles")
    .select(LISTING_COLUMNS)
    .eq("seller_profile_id", profileId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load your listings: ${error.message}`);
  return (data ?? []).map(mapSellerListing);
}

/** Full editable input for resuming the wizard on an existing draft. */
export async function getOwnListingInput(
  id: string,
  profileId: string,
): Promise<(ListingInput & { id: string; status: VehicleStatus }) | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .eq("seller_profile_id", profileId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(`Failed to load listing: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    status: data.status,
    makeId: data.make_id,
    modelId: data.model_id,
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
    numberOfOwners: data.number_of_owners ?? undefined,
    ownershipStatus: data.ownership_status ?? undefined,
    accidentHistory: data.accident_history ?? undefined,
    serviceHistory: data.service_history ?? undefined,
    registrationLocation: data.registration_location ?? undefined,
    description: data.description ?? undefined,
    city: data.city ?? undefined,
  };
}
