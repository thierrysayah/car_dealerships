import type { Vehicle } from "@/types/models";
import type {
  BodyType,
  Condition,
  Currency,
  FuelType,
  SellerType,
  Transmission,
} from "@/types/enums";

/*
  Pure marketplace query logic (filter / sort / paginate). Kept out of page
  components and free of I/O so it is unit-tested and reused by both the fixtures
  and Supabase data paths (spec §20).
*/

export interface VehicleFilters {
  q?: string;
  sellerType?: SellerType;
  make?: string;
  model?: string;
  yearMin?: number;
  yearMax?: number;
  priceMin?: number; // minor units
  priceMax?: number;
  currency?: Currency;
  mileageMax?: number;
  transmission?: Transmission;
  fuelType?: FuelType;
  bodyType?: BodyType;
  condition?: Condition;
  city?: string;
  dealerId?: string;
  featuredOnly?: boolean;
}

export type VehicleSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "mileage_asc";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

/** Public-visibility rule (spec §9). Sold stays reachable by URL but not in lists. */
export function isPubliclyListable(v: Vehicle): boolean {
  return (
    v.status === "active" &&
    (v.moderationStatus === "approved" || v.moderationStatus === "not_required")
  );
}

export function filterVehicles(all: Vehicle[], f: VehicleFilters): Vehicle[] {
  const q = f.q?.trim().toLowerCase();
  return all.filter((v) => {
    if (!isPubliclyListable(v)) return false;
    if (q) {
      const hay = `${v.make} ${v.model} ${v.trim ?? ""} ${v.city ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.sellerType && v.sellerType !== f.sellerType) return false;
    if (f.make && v.make.toLowerCase() !== f.make.toLowerCase()) return false;
    if (f.model && v.model.toLowerCase() !== f.model.toLowerCase()) return false;
    if (f.yearMin && v.year < f.yearMin) return false;
    if (f.yearMax && v.year > f.yearMax) return false;
    if (f.currency && v.currency !== f.currency) return false;
    if (f.priceMin != null && v.priceMinor < f.priceMin) return false;
    if (f.priceMax != null && v.priceMinor > f.priceMax) return false;
    if (f.mileageMax != null && (v.mileage ?? Infinity) > f.mileageMax) return false;
    if (f.transmission && v.transmission !== f.transmission) return false;
    if (f.fuelType && v.fuelType !== f.fuelType) return false;
    if (f.bodyType && v.bodyType !== f.bodyType) return false;
    if (f.condition && v.condition !== f.condition) return false;
    if (f.city && (v.city ?? "").toLowerCase() !== f.city.toLowerCase()) return false;
    if (f.dealerId && v.dealerId !== f.dealerId) return false;
    if (f.featuredOnly && v.featuredStatus === "standard") return false;
    return true;
  });
}

export function sortVehicles(items: Vehicle[], sort: VehicleSort): Vehicle[] {
  const copy = [...items];
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.priceMinor - b.priceMinor);
    case "price_desc":
      return copy.sort((a, b) => b.priceMinor - a.priceMinor);
    case "year_desc":
      return copy.sort((a, b) => b.year - a.year);
    case "mileage_asc":
      return copy.sort((a, b) => (a.mileage ?? Infinity) - (b.mileage ?? Infinity));
    case "newest":
    default:
      return copy.sort(
        (a, b) => new Date(b.publishedAt ?? b.createdAt).getTime() -
          new Date(a.publishedAt ?? a.createdAt).getTime(),
      );
  }
}

export function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    pageCount,
  };
}
