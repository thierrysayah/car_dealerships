/*
  Canonical enum values, mirrored from the database schema (spec §7).
  Keep these in sync with the SQL enums / check constraints.
*/

export const SELLER_TYPES = ["dealer", "private"] as const;
export type SellerType = (typeof SELLER_TYPES)[number];

export const VEHICLE_STATUSES = [
  "draft",
  "pending_payment",
  "payment_processing",
  "pending_review",
  "changes_requested",
  "active",
  "reserved",
  "sold",
  "expired",
  "rejected",
  "suspended",
  "archived",
] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export const MODERATION_STATUSES = [
  "not_required",
  "pending",
  "approved",
  "changes_requested",
  "rejected",
  "suspended",
] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "not_required",
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
  "partially_refunded",
] as const;
export type VehiclePaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const FEATURED_STATUSES = ["standard", "featured", "premium"] as const;
export type FeaturedStatus = (typeof FEATURED_STATUSES)[number];

export const CREATION_SOURCES = [
  "private_seller",
  "dealer_user",
  "platform_admin",
  "platform_moderator",
  "import",
] as const;
export type CreationSource = (typeof CREATION_SOURCES)[number];

export const PUBLICATION_SOURCES = [
  "dealer_direct",
  "admin_direct",
  "moderation_approval",
  "admin_override",
] as const;
export type PublicationSource = (typeof PUBLICATION_SOURCES)[number];

export const PUBLICATION_POLICIES = [
  "direct_publish",
  "moderate_dealer_submissions",
  "moderate_all_inventory",
] as const;
export type PublicationPolicy = (typeof PUBLICATION_POLICIES)[number];

export const DEALER_STATUSES = ["pending", "active", "suspended", "archived"] as const;
export type DealerStatus = (typeof DEALER_STATUSES)[number];

export const VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "verified",
  "rejected",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const DEALER_ROLES = ["owner", "admin", "editor", "viewer"] as const;
export type DealerRole = (typeof DEALER_ROLES)[number];

export const PLATFORM_ROLES = [
  "guest",
  "private_seller",
  "dealer_member",
  "dealer_admin",
  "platform_moderator",
  "platform_admin",
] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const CURRENCIES = ["USD", "LBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const TRANSMISSIONS = ["automatic", "manual", "cvt", "other"] as const;
export type Transmission = (typeof TRANSMISSIONS)[number];

export const FUEL_TYPES = [
  "petrol",
  "diesel",
  "hybrid",
  "electric",
  "plug_in_hybrid",
  "other",
] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export const BODY_TYPES = [
  "sedan",
  "suv",
  "hatchback",
  "coupe",
  "pickup",
  "van",
  "convertible",
  "wagon",
  "other",
] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export const CONDITIONS = ["new", "excellent", "good", "fair", "needs_work"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const DRIVETRAINS = ["fwd", "rwd", "awd", "4wd"] as const;
export type Drivetrain = (typeof DRIVETRAINS)[number];

export const MILEAGE_UNITS = ["km", "mi"] as const;
export type MileageUnit = (typeof MILEAGE_UNITS)[number];
