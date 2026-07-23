import type { Dealer } from "@/types/models";
import { DEALERS } from "@/lib/fixtures/data";
import { createServerSupabase } from "@/lib/supabase/server";
import { getVehiclesForDealer } from "./vehicles";

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapDealer(row: any, activeListingCount: number): Dealer {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    legalName: row.legal_name ?? null,
    description: row.description ?? null,
    logoUrl: row.logo_url ?? null,
    coverImageUrl: row.cover_image_url ?? null,
    phone: row.phone ?? null,
    whatsappNumber: row.whatsapp_number ?? null,
    email: row.email ?? null,
    websiteUrl: row.website_url ?? null,
    city: row.city ?? null,
    address: row.address ?? null,
    subscriptionPlan: row.subscription_plan ?? null,
    verificationStatus: row.verification_status,
    listingPublicationPolicy: row.listing_publication_policy,
    isFeatured: row.is_featured ?? false,
    status: row.status,
    activeListingCount,
    branches: (row.branches ?? []).map((b: any) => ({
      id: b.id,
      dealerId: row.id,
      name: b.name,
      phone: b.phone ?? null,
      whatsappNumber: b.whatsapp_number ?? null,
      city: b.city ?? null,
      address: b.address ?? null,
      isPrimary: b.is_primary ?? false,
    })),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const DEALER_COLUMNS =
  "id, name, slug, legal_name, description, logo_url, cover_image_url, phone, whatsapp_number, email, website_url, city, address, subscription_plan, verification_status, listing_publication_policy, is_featured, status, branches:branches(id, name, phone, whatsapp_number, city, address, is_primary)";

export async function listDealers(query?: string): Promise<Dealer[]> {
  const q = query?.trim();
  const supabase = await createServerSupabase();
  if (!supabase) {
    if (!q) return DEALERS;
    const needle = q.toLowerCase();
    return DEALERS.filter(
      (d) =>
        d.name.toLowerCase().includes(needle) ||
        (d.city ?? "").toLowerCase().includes(needle),
    );
  }

  let builder = supabase
    .from("dealers")
    .select(DEALER_COLUMNS)
    .eq("status", "active");
  if (q) {
    // Match on dealership name or city.
    builder = builder.or(`name.ilike.%${q}%,city.ilike.%${q}%`);
  }
  const { data, error } = await builder
    .order("is_featured", { ascending: false })
    .order("name");
  if (error) throw new Error(`Failed to load dealers: ${error.message}`);

  const dealers = data ?? [];
  return Promise.all(
    dealers.map(async (d) => mapDealer(d, (await getVehiclesForDealer(d.id)).length)),
  );
}

export async function getDealerBySlug(slug: string): Promise<Dealer | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return DEALERS.find((d) => d.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("dealers")
    .select(DEALER_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Failed to load dealer: ${error.message}`);
  if (!data) return null;
  return mapDealer(data, (await getVehiclesForDealer(data.id)).length);
}
