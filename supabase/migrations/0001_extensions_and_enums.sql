-- 0001 — Extensions and enum types.
-- All value sets mirror src/types/enums.ts. Keep them in sync.

create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";        -- trigram search on text (spec §20)

-- Identity / roles
create type platform_role as enum (
  'guest', 'private_seller', 'dealer_member', 'dealer_admin',
  'platform_moderator', 'platform_admin'
);
create type dealer_role as enum ('owner', 'admin', 'editor', 'viewer');
create type membership_status as enum ('invited', 'active', 'suspended', 'removed');

-- Dealer
create type dealer_status as enum ('pending', 'active', 'suspended', 'archived');
create type verification_status as enum ('unverified', 'pending', 'verified', 'rejected');
create type publication_policy as enum (
  'direct_publish', 'moderate_dealer_submissions', 'moderate_all_inventory'
);
create type branch_status as enum ('active', 'inactive');

-- Vehicle
create type seller_type as enum ('dealer', 'private');
create type vehicle_status as enum (
  'draft', 'pending_payment', 'payment_processing', 'pending_review',
  'changes_requested', 'active', 'reserved', 'sold', 'expired',
  'rejected', 'suspended', 'archived'
);
create type moderation_status as enum (
  'not_required', 'pending', 'approved', 'changes_requested', 'rejected', 'suspended'
);
create type vehicle_payment_status as enum (
  'not_required', 'unpaid', 'pending', 'paid', 'failed', 'refunded', 'partially_refunded'
);
create type featured_status as enum ('standard', 'featured', 'premium');
create type creation_source as enum (
  'private_seller', 'dealer_user', 'platform_admin', 'platform_moderator', 'import'
);
create type publication_source as enum (
  'dealer_direct', 'admin_direct', 'moderation_approval', 'admin_override'
);
create type transmission as enum ('automatic', 'manual', 'cvt', 'other');
create type fuel_type as enum ('petrol', 'diesel', 'hybrid', 'electric', 'plug_in_hybrid', 'other');
create type body_type as enum (
  'sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'convertible', 'wagon', 'other'
);
create type vehicle_condition as enum ('new', 'excellent', 'good', 'fair', 'needs_work');
create type drivetrain as enum ('fwd', 'rwd', 'awd', '4wd');
create type mileage_unit as enum ('km', 'mi');
create type currency_code as enum ('USD', 'LBP');

-- Commerce
create type payment_provider as enum ('mock', 'stripe', 'whish');
create type payment_type as enum (
  'private_listing', 'listing_renewal', 'featured_listing', 'dealer_subscription', 'other'
);
create type payment_status as enum (
  'created', 'pending', 'succeeded', 'failed', 'cancelled', 'refunded', 'partially_refunded'
);
create type offer_status as enum ('active', 'accepted', 'rejected', 'expired', 'withdrawn');

-- Engagement
create type lead_source as enum (
  'marketplace', 'dealer_storefront', 'featured_listing', 'direct_link', 'search', 'social'
);
create type lead_channel as enum ('whatsapp', 'phone', 'form', 'email');
create type lead_status as enum ('new', 'contacted', 'qualified', 'closed', 'spam');
create type report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type image_moderation_status as enum ('pending', 'approved', 'rejected');
