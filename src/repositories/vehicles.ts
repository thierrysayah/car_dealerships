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
  Vehicle data access. Public reads go through the `public_vehicles` view (a
  flat, security-definer read model that omits vin/plate and masks private-seller
  contact — see migration 0015). Falls back to in-memory fixtures when Supabase
  is not configured so the marketplace is reviewable before a backend exists.
*/

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapViewRow(row: any): Vehicle {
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
          displayName: row.dealer_name ?? "Dealer",
          city: row.dealer_city ?? row.city ?? null,
          phone: row.dealer_phone ?? null,
          whatsappNumber: row.dealer_whatsapp ?? null,
          verified: row.dealer_verified ?? false,
          dealerSlug: row.dealer_slug ?? null,
        }
      : {
          type: "private",
          displayName: row.seller_display_name ?? "Private seller",
          city: row.seller_city ?? row.city ?? null,
          phone: row.seller_phone ?? null,
          whatsappNumber: row.seller_whatsapp ?? null,
          verified: row.seller_verified ?? false,
          dealerSlug: null,
        };

  return {
    id: row.id,
    listingReference: row.listing_reference,
    slug: row.slug,
    sellerType: row.seller_type,
    dealerId: row.dealer_id,
    branchId: row.branch_id,
    make: row.make ?? "",
    model: row.model ?? "",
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

async function loadAllPublic(): Promise<Vehicle[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return VEHICLES;

  const { data, error } = await supabase.from("public_vehicles").select("*");
  if (error) throw new Error(`Failed to load vehicles: ${error.message}`);
  return (data ?? []).map(mapViewRow);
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
    .from("public_vehicles")
    .select("*")
    .eq("listing_reference", reference)
    .maybeSingle();
  if (error) throw new Error(`Failed to load vehicle: ${error.message}`);
  return data ? mapViewRow(data) : null;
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
