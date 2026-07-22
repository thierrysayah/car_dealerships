import { z } from "zod";
import {
  BODY_TYPES,
  CONDITIONS,
  CURRENCIES,
  DRIVETRAINS,
  FUEL_TYPES,
  MILEAGE_UNITS,
  TRANSMISSIONS,
} from "@/types/enums";

/*
  Listing input validation (spec §12, §29). One schema drives every wizard step:
  fields are optional so drafts can be saved partially, and `assertSubmittable`
  enforces the minimum required set before a listing is paid for / submitted.
  All input is validated server-side — the browser is never trusted.
*/

const optionalString = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));

// Lenient UUID-shape check (accepts any hex UUID form, incl. seeded catalog ids
// whose version nibble isn't RFC-strict). Referential integrity is enforced by the
// database foreign keys, so a strict RFC check here only causes false rejections.
const idLike = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, "Invalid selection");

export const listingInputSchema = z.object({
  makeId: idLike.optional(),
  modelId: idLike.optional(),
  branchId: idLike.optional(), // dealer listings only
  trim: optionalString(80),
  year: z.coerce.number().int().min(1950).max(2100).optional(),

  priceMinor: z.coerce.number().int().min(0).max(1_000_000_000_000).optional(),
  currency: z.enum(CURRENCIES).optional(),
  negotiable: z.coerce.boolean().optional(),
  mileage: z.coerce.number().int().min(0).max(100_000_000).optional(),
  mileageUnit: z.enum(MILEAGE_UNITS).optional(),
  transmission: z.enum(TRANSMISSIONS).optional(),
  fuelType: z.enum(FUEL_TYPES).optional(),
  condition: z.enum(CONDITIONS).optional(),

  bodyType: z.enum(BODY_TYPES).optional(),
  exteriorColor: optionalString(40),
  interiorColor: optionalString(40),
  drivetrain: z.enum(DRIVETRAINS).optional(),
  engineSize: optionalString(30),
  cylinders: z.coerce.number().int().min(0).max(16).optional(),

  numberOfOwners: z.coerce.number().int().min(0).max(50).optional(),
  ownershipStatus: optionalString(40),
  accidentHistory: optionalString(600),
  serviceHistory: optionalString(600),
  registrationLocation: optionalString(80),

  description: optionalString(4000),
  city: optionalString(80),
});

export type ListingInput = z.infer<typeof listingInputSchema>;

/** Fields a listing must have before it can be paid for and submitted for review. */
export const REQUIRED_TO_SUBMIT = [
  "makeId",
  "modelId",
  "year",
  "priceMinor",
  "currency",
  "mileage",
  "city",
] as const;

export interface SubmitValidation {
  ok: boolean;
  missing: string[];
}

export function validateSubmittable(input: ListingInput): SubmitValidation {
  const missing = REQUIRED_TO_SUBMIT.filter((k) => {
    const v = input[k];
    return v === undefined || v === null || v === "";
  });
  return { ok: missing.length === 0, missing };
}
