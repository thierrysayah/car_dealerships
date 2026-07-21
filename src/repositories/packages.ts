import type { Currency, SellerType } from "@/types/enums";
import { createServerSupabase } from "@/lib/supabase/server";

export interface ListingPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sellerType: SellerType;
  priceMinor: number;
  currency: Currency;
  durationDays: number;
  imageLimit: number;
  includesFeaturedPlacement: boolean;
}

// Dev fallback mirrors the seeded "Standard private listing" (spec §7.9 / §35).
const FIXTURE_PACKAGES: ListingPackage[] = [
  {
    id: "pkg-standard",
    name: "Standard private listing",
    slug: "standard-private",
    description: "Standard marketplace placement for a private sale.",
    sellerType: "private",
    priceMinor: 500,
    currency: "USD",
    durationDays: 30,
    imageLimit: 20,
    includesFeaturedPlacement: false,
  },
];

export async function getPackageById(id: string): Promise<ListingPackage | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return FIXTURE_PACKAGES.find((p) => p.id === id) ?? null;
  const { data, error } = await supabase
    .from("listing_packages")
    .select(
      "id, name, slug, description, seller_type, price_minor, currency, duration_days, image_limit, includes_featured_placement",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Failed to load package: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    sellerType: data.seller_type,
    priceMinor: Number(data.price_minor),
    currency: data.currency,
    durationDays: data.duration_days,
    imageLimit: data.image_limit,
    includesFeaturedPlacement: data.includes_featured_placement,
  };
}

export async function listActivePackages(
  sellerType: SellerType = "private",
): Promise<ListingPackage[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return FIXTURE_PACKAGES.filter((p) => p.sellerType === sellerType);

  const { data, error } = await supabase
    .from("listing_packages")
    .select(
      "id, name, slug, description, seller_type, price_minor, currency, duration_days, image_limit, includes_featured_placement",
    )
    .eq("is_active", true)
    .eq("seller_type", sellerType)
    .order("price_minor");
  if (error) throw new Error(`Failed to load packages: ${error.message}`);

  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    sellerType: p.seller_type,
    priceMinor: Number(p.price_minor),
    currency: p.currency,
    durationDays: p.duration_days,
    imageLimit: p.image_limit,
    includesFeaturedPlacement: p.includes_featured_placement,
  }));
}
