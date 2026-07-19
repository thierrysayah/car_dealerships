import type {
  BodyType,
  Condition,
  CreationSource,
  Currency,
  DealerStatus,
  Drivetrain,
  FeaturedStatus,
  FuelType,
  MileageUnit,
  ModerationStatus,
  PublicationPolicy,
  PublicationSource,
  SellerType,
  Transmission,
  VehiclePaymentStatus,
  VehicleStatus,
  VerificationStatus,
} from "./enums";

/*
  Domain models used across the app. These are the shapes the repository layer
  returns — deliberately decoupled from the raw DB row so we can swap the data
  source (Supabase now, a search engine later per spec §20) without touching UI.
*/

export interface Branch {
  id: string;
  dealerId: string;
  name: string;
  phone: string | null;
  whatsappNumber: string | null;
  city: string | null;
  address: string | null;
  isPrimary: boolean;
}

export interface Dealer {
  id: string;
  name: string;
  slug: string;
  legalName: string | null;
  description: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  email: string | null;
  websiteUrl: string | null;
  city: string | null;
  address: string | null;
  subscriptionPlan: string | null;
  verificationStatus: VerificationStatus;
  listingPublicationPolicy: PublicationPolicy;
  isFeatured: boolean;
  status: DealerStatus;
  branches: Branch[];
  activeListingCount: number;
}

export interface VehicleImage {
  id: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  altText: string | null;
  displayOrder: number;
  isPrimary: boolean;
}

/** Public-safe seller summary. VIN and plate are never included here. */
export interface SellerSummary {
  type: SellerType;
  displayName: string;
  city: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  verified: boolean;
  dealerSlug: string | null;
}

export interface Vehicle {
  id: string;
  listingReference: string;
  slug: string;
  sellerType: SellerType;
  dealerId: string | null;
  branchId: string | null;
  make: string;
  model: string;
  trim: string | null;
  year: number;
  priceMinor: number;
  currency: Currency;
  negotiable: boolean;
  mileage: number | null;
  mileageUnit: MileageUnit;
  transmission: Transmission | null;
  fuelType: FuelType | null;
  bodyType: BodyType | null;
  drivetrain: Drivetrain | null;
  engineSize: string | null;
  cylinders: number | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  condition: Condition | null;
  numberOfOwners: number | null;
  accidentHistory: string | null;
  serviceHistory: string | null;
  registrationLocation: string | null;
  description: string | null;
  city: string | null;
  status: VehicleStatus;
  moderationStatus: ModerationStatus;
  paymentStatus: VehiclePaymentStatus;
  featuredStatus: FeaturedStatus;
  creationSource: CreationSource;
  publicationSource: PublicationSource | null;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  images: VehicleImage[];
  seller: SellerSummary;
}
