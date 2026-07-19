import { describe, expect, it } from "vitest";
import type { Vehicle } from "@/types/models";
import {
  filterVehicles,
  isPubliclyListable,
  paginate,
  sortVehicles,
} from "./marketplace-query";

function v(partial: Partial<Vehicle>): Vehicle {
  return {
    id: "x",
    listingReference: "LB-X",
    slug: "x",
    sellerType: "dealer",
    dealerId: "d1",
    branchId: null,
    make: "Toyota",
    model: "Corolla",
    trim: null,
    year: 2020,
    priceMinor: 1_000_000,
    currency: "USD",
    negotiable: false,
    mileage: 50000,
    mileageUnit: "km",
    transmission: "automatic",
    fuelType: "petrol",
    bodyType: "sedan",
    drivetrain: null,
    engineSize: null,
    cylinders: null,
    exteriorColor: null,
    interiorColor: null,
    condition: "good",
    numberOfOwners: null,
    accidentHistory: null,
    serviceHistory: null,
    registrationLocation: null,
    description: null,
    city: "Beirut",
    status: "active",
    moderationStatus: "approved",
    paymentStatus: "not_required",
    featuredStatus: "standard",
    creationSource: "dealer_user",
    publicationSource: "dealer_direct",
    publishedAt: "2026-01-01T00:00:00Z",
    expiresAt: null,
    createdAt: "2026-01-01T00:00:00Z",
    images: [],
    seller: {
      type: "dealer",
      displayName: "D",
      city: "Beirut",
      phone: null,
      whatsappNumber: null,
      verified: true,
      dealerSlug: "d",
    },
    ...partial,
  };
}

describe("public visibility", () => {
  it("hides non-active / non-approved listings", () => {
    expect(isPubliclyListable(v({}))).toBe(true);
    expect(isPubliclyListable(v({ status: "draft" }))).toBe(false);
    expect(isPubliclyListable(v({ status: "sold" }))).toBe(false);
    expect(isPubliclyListable(v({ status: "expired" }))).toBe(false);
    expect(isPubliclyListable(v({ moderationStatus: "pending" }))).toBe(false);
    expect(isPubliclyListable(v({ moderationStatus: "rejected" }))).toBe(false);
    expect(isPubliclyListable(v({ moderationStatus: "not_required" }))).toBe(true);
  });

  it("filters out hidden listings even when they match other criteria", () => {
    const list = [v({ id: "a" }), v({ id: "b", status: "suspended" })];
    expect(filterVehicles(list, {}).map((x) => x.id)).toEqual(["a"]);
  });
});

describe("filters", () => {
  const list = [
    v({ id: "cheap", priceMinor: 500_000, make: "Kia", sellerType: "private" }),
    v({ id: "mid", priceMinor: 2_000_000, make: "Toyota" }),
    v({ id: "dear", priceMinor: 5_000_000, make: "BMW", mileage: 20000 }),
  ];

  it("price range in minor units", () => {
    expect(
      filterVehicles(list, { priceMin: 1_000_000, priceMax: 3_000_000 }).map((x) => x.id),
    ).toEqual(["mid"]);
  });

  it("seller type + make", () => {
    expect(filterVehicles(list, { sellerType: "private" }).map((x) => x.id)).toEqual(["cheap"]);
    expect(filterVehicles(list, { make: "bmw" }).map((x) => x.id)).toEqual(["dear"]);
  });

  it("free-text query", () => {
    expect(filterVehicles(list, { q: "toyota" }).map((x) => x.id)).toEqual(["mid"]);
  });
});

describe("sort + paginate", () => {
  const list = [
    v({ id: "a", priceMinor: 3_000_000, year: 2018, mileage: 90000 }),
    v({ id: "b", priceMinor: 1_000_000, year: 2022, mileage: 10000 }),
    v({ id: "c", priceMinor: 2_000_000, year: 2020, mileage: 50000 }),
  ];

  it("price ascending", () => {
    expect(sortVehicles(list, "price_asc").map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("newest model year", () => {
    expect(sortVehicles(list, "year_desc").map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("lowest mileage", () => {
    expect(sortVehicles(list, "mileage_asc").map((x) => x.id)).toEqual(["b", "c", "a"]);
  });

  it("paginates and clamps page", () => {
    const p = paginate([1, 2, 3, 4, 5], 2, 2);
    expect(p).toMatchObject({ items: [3, 4], page: 2, pageCount: 3, total: 5 });
    expect(paginate([1, 2, 3], 99, 2).page).toBe(2);
  });
});
