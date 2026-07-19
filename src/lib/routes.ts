import type { Vehicle } from "@/types/models";

/** Human-readable vehicle URL: /cars/LB-4F9K2-toyota-land-cruiser-prado-2021 */
export function vehicleHref(v: Pick<Vehicle, "listingReference" | "slug">): string {
  return `/cars/${v.listingReference}-${v.slug}`;
}

/** Extract the listing reference from a "[ref]-[slug]" path segment. */
export function parseListingReference(segment: string): string | null {
  const match = segment.match(/^(LB-[A-Z0-9]+)-/i);
  return match ? match[1].toUpperCase() : null;
}

export function dealerHref(slug: string): string {
  return `/dealers/${slug}`;
}
