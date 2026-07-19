import {
  BODY_TYPES,
  FUEL_TYPES,
  SELLER_TYPES,
  TRANSMISSIONS,
} from "@/types/enums";
import type { VehicleFilters, VehicleSort } from "./marketplace-query";

type SP = Record<string, string | string[] | undefined>;

function str(sp: SP, key: string): string | undefined {
  const v = sp[key];
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function num(sp: SP, key: string): number | undefined {
  const v = str(sp, key);
  if (v == null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function oneOf<T extends readonly string[]>(
  sp: SP,
  key: string,
  allowed: T,
): T[number] | undefined {
  const v = str(sp, key);
  return v && (allowed as readonly string[]).includes(v) ? (v as T[number]) : undefined;
}

/** Parse URL search params into typed marketplace filters. Prices are USD major → minor. */
export function parseFilters(sp: SP): VehicleFilters {
  const priceMin = num(sp, "priceMin");
  const priceMax = num(sp, "priceMax");
  return {
    q: str(sp, "q"),
    sellerType: oneOf(sp, "sellerType", SELLER_TYPES),
    make: str(sp, "make"),
    model: str(sp, "model"),
    yearMin: num(sp, "yearMin"),
    yearMax: num(sp, "yearMax"),
    priceMin: priceMin != null ? priceMin * 100 : undefined,
    priceMax: priceMax != null ? priceMax * 100 : undefined,
    mileageMax: num(sp, "mileageMax"),
    transmission: oneOf(sp, "transmission", TRANSMISSIONS),
    fuelType: oneOf(sp, "fuelType", FUEL_TYPES),
    bodyType: oneOf(sp, "bodyType", BODY_TYPES),
    city: str(sp, "city"),
    dealerId: str(sp, "dealerId"),
    featuredOnly: str(sp, "featured") === "true" || undefined,
  };
}

const SORTS: VehicleSort[] = [
  "newest",
  "price_asc",
  "price_desc",
  "year_desc",
  "mileage_asc",
];

export function parseSort(sp: SP): VehicleSort {
  const v = str(sp, "sort");
  return v && SORTS.includes(v as VehicleSort) ? (v as VehicleSort) : "newest";
}

export function parsePage(sp: SP): number {
  return Math.max(1, num(sp, "page") ?? 1);
}
