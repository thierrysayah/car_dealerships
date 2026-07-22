import { describe, expect, it } from "vitest";
import { listingInputSchema, validateSubmittable } from "./schema";

describe("listingInputSchema", () => {
  it("accepts seed-style catalog ids (non-RFC-strict UUID form)", () => {
    const r = listingInputSchema.safeParse({
      makeId: "10000000-0000-0000-0000-000000000001",
      modelId: "20000000-0000-0000-0000-000000000001",
      year: "2026",
      currency: "USD",
      mileageUnit: "km",
    });
    expect(r.success).toBe(true);
  });

  it("rejects a malformed id", () => {
    const r = listingInputSchema.safeParse({ makeId: "not-a-uuid" });
    expect(r.success).toBe(false);
  });

  it("coerces numeric strings and validates submittable set", () => {
    const parsed = listingInputSchema.parse({
      makeId: "10000000-0000-0000-0000-000000000001",
      modelId: "20000000-0000-0000-0000-000000000001",
      year: "2021",
      priceMinor: "3700000",
      currency: "USD",
      mileage: "78000",
      city: "Beirut",
    });
    expect(validateSubmittable(parsed).ok).toBe(true);
    expect(parsed.year).toBe(2021);
    expect(parsed.priceMinor).toBe(3700000);
  });
});
