-- 0007 — Engagement: leads, favorites, saved_searches, reports (spec §7.12–7.15).

-- 7.12 leads
create table leads (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles (id) on delete set null,
  dealer_id uuid references dealers (id) on delete set null,
  private_seller_profile_id uuid references profiles (id) on delete set null,
  buyer_profile_id uuid references profiles (id) on delete set null,
  buyer_name text,
  buyer_phone text,
  buyer_email text,
  message text,
  source lead_source not null default 'marketplace',
  channel lead_channel not null,
  status lead_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_vehicle_idx on leads (vehicle_id);
create index leads_dealer_idx on leads (dealer_id);
create index leads_seller_idx on leads (private_seller_profile_id);

create trigger leads_set_updated_at
  before update on leads
  for each row execute function set_updated_at();

-- 7.13 favorites
create table favorites (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, vehicle_id)
);

-- 7.14 saved_searches
create table saved_searches (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  filters_json jsonb not null default '{}'::jsonb,
  email_notifications_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index saved_searches_profile_idx on saved_searches (profile_id);

create trigger saved_searches_set_updated_at
  before update on saved_searches
  for each row execute function set_updated_at();

-- 7.15 reports
create table reports (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  reported_by_profile_id uuid references profiles (id) on delete set null,
  reason text not null,
  details text,
  status report_status not null default 'open',
  reviewed_by_profile_id uuid references profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index reports_vehicle_idx on reports (vehicle_id);
create index reports_status_idx on reports (status);
