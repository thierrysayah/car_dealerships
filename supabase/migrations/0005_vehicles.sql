-- 0005 — Vehicles and vehicle images (spec §7.7–7.8).
-- One table serves both dealer and private listings.

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  listing_reference text not null unique default gen_listing_reference(),
  slug text not null,

  seller_type seller_type not null,
  dealer_id uuid references dealers (id) on delete cascade,
  seller_profile_id uuid references profiles (id) on delete set null,
  branch_id uuid references branches (id) on delete set null,

  make_id uuid not null references vehicle_makes (id),
  model_id uuid not null references vehicle_models (id),
  trim text,
  year int not null check (year between 1950 and 2100),

  price_minor bigint not null check (price_minor >= 0),
  currency currency_code not null default 'USD',
  negotiable boolean not null default false,

  mileage int check (mileage is null or mileage >= 0),
  mileage_unit mileage_unit not null default 'km',
  transmission transmission,
  fuel_type fuel_type,
  body_type body_type,
  drivetrain drivetrain,
  engine_size text,
  cylinders int check (cylinders is null or cylinders between 0 and 16),
  exterior_color text,
  interior_color text,
  condition vehicle_condition,
  ownership_status text,
  number_of_owners int check (number_of_owners is null or number_of_owners >= 0),
  accident_history text,
  service_history text,
  registration_location text,

  -- Sensitive: never exposed publicly by default (see public view in 0011).
  plate_number text,
  vin text,

  description text,
  city text,

  status vehicle_status not null default 'draft',
  moderation_status moderation_status not null default 'not_required',
  payment_status vehicle_payment_status not null default 'not_required',
  featured_status featured_status not null default 'standard',

  created_by_profile_id uuid references profiles (id),
  last_modified_by_profile_id uuid references profiles (id),
  creation_source creation_source not null,
  publication_source publication_source,
  published_by_profile_id uuid references profiles (id),

  published_at timestamptz,
  expires_at timestamptz,
  reserved_at timestamptz,
  sold_at timestamptz,
  rejected_reason text,
  moderation_notes text,
  publication_override_reason text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  -- A private listing has a seller and no dealer; a dealer listing has a dealer.
  constraint vehicles_seller_shape check (
    (seller_type = 'private' and seller_profile_id is not null and dealer_id is null)
    or
    (seller_type = 'dealer' and dealer_id is not null)
  ),
  -- Dealer listings never require a private-seller payment.
  constraint vehicles_dealer_payment check (
    seller_type = 'private' or payment_status = 'not_required'
  ),
  -- Override reason must be present when publication came via admin override.
  constraint vehicles_override_reason check (
    publication_source is distinct from 'admin_override'
    or publication_override_reason is not null
  )
);

-- Search indexes (spec §20).
create index vehicles_status_idx on vehicles (status);
create index vehicles_moderation_idx on vehicles (moderation_status);
create index vehicles_seller_type_idx on vehicles (seller_type);
create index vehicles_make_idx on vehicles (make_id);
create index vehicles_model_idx on vehicles (model_id);
create index vehicles_year_idx on vehicles (year);
create index vehicles_price_idx on vehicles (price_minor);
create index vehicles_mileage_idx on vehicles (mileage);
create index vehicles_currency_idx on vehicles (currency);
create index vehicles_city_idx on vehicles (city);
create index vehicles_dealer_idx on vehicles (dealer_id);
create index vehicles_branch_idx on vehicles (branch_id);
create index vehicles_creation_source_idx on vehicles (creation_source);
create index vehicles_published_at_idx on vehicles (published_at desc);
create index vehicles_expires_at_idx on vehicles (expires_at);
-- Composite index matching the public-visibility query.
create index vehicles_public_visible_idx
  on vehicles (status, moderation_status, published_at desc)
  where deleted_at is null;

create trigger vehicles_set_updated_at
  before update on vehicles
  for each row execute function set_updated_at();

-- 7.8 vehicle_images
create table vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  cloudinary_public_id text,
  image_url text not null,
  thumbnail_url text,
  width int,
  height int,
  format text,
  file_size int,
  alt_text text,
  display_order int not null default 0,
  is_primary boolean not null default false,
  moderation_status image_moderation_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index vehicle_images_vehicle_idx on vehicle_images (vehicle_id, display_order);
-- Only one primary image per vehicle.
create unique index vehicle_images_one_primary
  on vehicle_images (vehicle_id) where is_primary;
