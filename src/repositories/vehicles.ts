import type { Vehicle, VehicleImage, SellerSummary } from "@/types/models";
import { VEHICLES } from "@/lib/fixtures/data";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  filterVehicles,
  paginate,
  sortVehicles,
  type Paginated,
  type VehicleFilters,
  type VehicleSort,
} from "@/services/marketplace-query";

/*
  Vehicle data access. Uses Supabase when configured; otherwise falls back to
  in-memory fixtures so the marketplace is reviewable before a backend exists.
  Sensitive columns (vin, plate_number) are never selected here.
*/

const PUBLIC_COLUMNS = [
  "id",
  "listing_reference",
  "slug",
  "seller_type",
  "dealer_id",
  "seller_profile_id",
  "branch_id",
  "trim",
  "year",
  "price_minor",
  "currency",
  "negotiable",
  "mileage",
  "mileage_unit",
  "transmission",
  "fuel_type",
  "body_type",
  "drivetrain",
  "engine_size",
  "cylinders",
  "exterior_color",
  "interior_color",
  "condition",
  "number_of_owners",
  "accident_history",
  "service_history",
  "registration_location",
  "description",
  "city",
  "status",
  "moderation_status",
  "payment_status",
  "featured_status",
  "creation_source",
  "publication_source",
  "published_at",
  "expires_at",
  "created_at",
  "make:make_id(name)",
  "model:model_id(name)",
  "dealer:dealer_id(name, slug, city, phone, whatsapp_number, verification_status)",
  "images:vehicle_images(id, image_url, thumbnail_url, alt_text, display_order, is_primary)",
  "seller:seller_profile_id(full_name, city, phone, whatsapp_number, is_verified)",
].join(", ");

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapRow(row: any): Vehicle {
  const images: VehicleImage[] = (row.images ?? [])
    .map((i: any) => ({
      id: i.id,
      imageUrl: i.image_url,
      thumbnailUrl: i.thumbnail_url,
      altText: i.alt_text,
      displayOrder: i.display_order ?? 0,
      isPrimary: i.is_primary ?? false,
    }))
    .sort((a: VehicleImage, b: VehicleImage) => a.displayOrder - b.displayOrder);

  const seller: SellerSummary =
    row.seller_type === "dealer"
      ? {
          type: "dealer",
          displayName: row.dealer?.name ?? "Dealer",
          city: row.dealer?.city ?? row.city ?? null,
          phone: row.dealer?.phone ?? null,
          whatsappNumber: row.dealer?.whatsapp_number ?? null,
          verified: row.dealer?.verification_status === "verified",
          dealerSlug: row.dealer?.slug ?? null,
        }
      : {
          type: "private",
          displayName: maskName(row.seller?.full_name),
          city: row.seller?.city ?? row.city ?? null,
          phone: row.seller?.phone ?? null,
          whatsappNumber: row.seller?.whatsapp_number ?? null,
          verified: false,
          dealerSlug: null,
        };

  return {
    id: row.id,
    listingReference: row.listing_reference,
    slug: row.slug,
    sellerType: row.seller_type,
    dealerId: row.dealer_id,
    branchId: row.branch_id,
    make: row.make?.name ?? "",
    model: row.model?.name ?? "",
    trim: row.trim,
    year: row.year,
    priceMinor: Number(row.price_minor),
    currency: row.currency,
    negotiable: row.negotiable,
    mileage: row.mileage,
    mileageUnit: row.mileage_unit,
    transmission: row.transmission,
    fuelType: row.fuel_type,
    bodyType: row.body_type,
    drivetrain: row.drivetrain,
    engineSize: row.engine_size,
    cylinders: row.cylinders,
    exteriorColor: row.exterior_color,
    interiorColor: row.interior_color,
    condition: row.condition,
    numberOfOwners: row.number_of_owners,
    accidentHistory: row.accident_history,
    serviceHistory: row.service_history,
    registrationLocation: row.registration_location,
    description: row.description,
    city: row.city,
    status: row.status,
    moderationStatus: row.moderation_status,
    paymentStatus: row.payment_status,
    featuredStatus: row.featured_status,
    creationSource: row.creation_source,
    publicationSource: row.publication_source,
    publishedAt: row.published_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    images,
    seller,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Private sellers are shown by first name + last initial only. */
function maskName(full?: string | null): string {
  if (!full) return "Private seller";
  const parts = full.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

async function loadAllPublic(): Promise<Vehicle[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return VEHICLES;

  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_COLUMNS)
    .is("deleted_at", null)
    .eq("status", "active")
    .in("moderation_status", ["approved", "not_required"]);

  if (error) throw new Error(`Failed to load vehicles: ${error.message}`);
  return (data ?? []).map(mapRow);
}

export async function searchVehicles(
  filters: VehicleFilters,
  sort: VehicleSort,
  page: number,
  pageSize = 12,
): Promise<Paginated<Vehicle>> {
  const all = await loadAllPublic();
  const filtered = sortVehicles(filterVehicles(all, filters), sort);
  return paginate(filtered, page, pageSize);
}

export async function getVehicleByReference(reference: string): Promise<Vehicle | null> {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return VEHICLES.find((v) => v.listingReference === reference) ?? null;
  }
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_COLUMNS)
    .eq("listing_reference", reference)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(`Failed to load vehicle: ${error.message}`);
  return data ? mapRow(data) : null;
}

export async function getVehiclesForDealer(dealerId: string): Promise<Vehicle[]> {
  const all = await loadAllPublic();
  return sortVehicles(
    all.filter((v) => v.dealerId === dealerId),
    "newest",
  );
}

export function usingFixtures(): boolean {
  return !isSupabaseConfigured();
}
