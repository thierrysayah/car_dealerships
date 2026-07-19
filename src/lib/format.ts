import type {
  BodyType,
  Condition,
  Drivetrain,
  FuelType,
  Transmission,
} from "@/types/enums";

/** Human labels for enum values. Kept in one place for consistency. */

const LABELS: Record<string, string> = {
  // transmission
  automatic: "Automatic",
  manual: "Manual",
  cvt: "CVT",
  // fuel
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Electric",
  plug_in_hybrid: "Plug-in hybrid",
  // body
  sedan: "Sedan",
  suv: "SUV",
  hatchback: "Hatchback",
  coupe: "Coupé",
  pickup: "Pickup",
  van: "Van",
  convertible: "Convertible",
  wagon: "Wagon",
  // condition
  new: "New",
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  needs_work: "Needs work",
  // drivetrain
  fwd: "FWD",
  rwd: "RWD",
  awd: "AWD",
  "4wd": "4WD",
  other: "Other",
};

export function label(
  value: Transmission | FuelType | BodyType | Condition | Drivetrain | string | null,
): string {
  if (!value) return "—";
  return LABELS[value] ?? value;
}

/** Compact mileage, e.g. 78400 → "78,400 km". */
export function formatMileage(mileage: number | null, unit: "km" | "mi"): string {
  if (mileage == null) return "—";
  return `${new Intl.NumberFormat("en-US").format(mileage)} ${unit}`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Days until an ISO date, floored. Negative if past. */
export function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((new Date(iso).getTime() - Date.now()) / 86400000);
}
