-- 0006 — Commerce: listing_packages, payments, dealer_offers (spec §7.9–7.11).

-- 7.9 listing_packages
create table listing_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  seller_type seller_type not null default 'private',
  price_minor bigint not null check (price_minor >= 0),
  currency currency_code not null default 'USD',
  duration_days int not null check (duration_days > 0),
  image_limit int not null default 20 check (image_limit > 0),
  includes_featured_placement boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger listing_packages_set_updated_at
  before update on listing_packages
  for each row execute function set_updated_at();

-- 7.10 payments
create table payments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles (id) on delete set null,
  vehicle_id uuid references vehicles (id) on delete set null,
  dealer_id uuid references dealers (id) on delete set null,
  listing_package_id uuid references listing_packages (id),
  provider payment_provider not null,
  provider_payment_id text,
  provider_session_id text,
  type payment_type not null,
  amount_minor bigint not null check (amount_minor >= 0),
  currency currency_code not null default 'USD',
  status payment_status not null default 'created',
  metadata_json jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  failed_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Idempotency: a provider payment id is unique per provider (spec §13).
  unique (provider, provider_payment_id)
);
create index payments_profile_idx on payments (profile_id);
create index payments_vehicle_idx on payments (vehicle_id);
create index payments_status_idx on payments (status);

create trigger payments_set_updated_at
  before update on payments
  for each row execute function set_updated_at();

-- 7.11 dealer_offers
create table dealer_offers (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  dealer_id uuid not null references dealers (id) on delete cascade,
  submitted_by_profile_id uuid references profiles (id) on delete set null,
  amount_minor bigint not null check (amount_minor > 0),
  currency currency_code not null default 'USD',
  message text,
  status offer_status not null default 'active',
  expires_at timestamptz,
  accepted_at timestamptz,
  rejected_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index dealer_offers_vehicle_idx on dealer_offers (vehicle_id);
create index dealer_offers_dealer_idx on dealer_offers (dealer_id);
-- A dealer may have at most one active offer per vehicle.
create unique index dealer_offers_one_active
  on dealer_offers (vehicle_id, dealer_id) where status = 'active';

create trigger dealer_offers_set_updated_at
  before update on dealer_offers
  for each row execute function set_updated_at();
