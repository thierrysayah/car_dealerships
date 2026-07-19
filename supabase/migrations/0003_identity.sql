-- 0003 — Identity: profiles, dealers, dealer_members, branches (spec §7.1–7.4).

-- 7.1 profiles
create table profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete cascade,
  platform_role platform_role not null default 'private_seller',
  full_name text,
  email text,
  phone text,
  whatsapp_number text,
  avatar_url text,
  preferred_language text not null default 'en',
  country_code text not null default 'LB',
  city text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_auth_user_id_idx on profiles (auth_user_id);

create trigger profiles_set_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- 7.2 dealers
create table dealers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  legal_name text,
  description text,
  logo_url text,
  cover_image_url text,
  phone text,
  whatsapp_number text,
  email text,
  website_url text,
  country_code text not null default 'LB',
  city text,
  address text,
  latitude double precision,
  longitude double precision,
  subscription_plan text,
  subscription_status text,
  verification_status verification_status not null default 'unverified',
  -- Safe, configurable default (spec §7.2). Changed only by platform admins.
  listing_publication_policy publication_policy not null default 'moderate_dealer_submissions',
  is_featured boolean not null default false,
  status dealer_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index dealers_status_idx on dealers (status);
create index dealers_verification_idx on dealers (verification_status);

create trigger dealers_set_updated_at
  before update on dealers
  for each row execute function set_updated_at();

-- 7.3 dealer_members (membership table — a user may belong to multiple dealers)
create table dealer_members (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references dealers (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  role dealer_role not null default 'viewer',
  status membership_status not null default 'active',
  invited_by uuid references profiles (id),
  invited_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (dealer_id, profile_id)
);
create index dealer_members_profile_idx on dealer_members (profile_id);
create index dealer_members_dealer_idx on dealer_members (dealer_id);

-- 7.4 branches
create table branches (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references dealers (id) on delete cascade,
  name text not null,
  phone text,
  whatsapp_number text,
  email text,
  city text,
  address text,
  latitude double precision,
  longitude double precision,
  is_primary boolean not null default false,
  status branch_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index branches_dealer_idx on branches (dealer_id);
-- At most one primary branch per dealer.
create unique index branches_one_primary_per_dealer
  on branches (dealer_id) where is_primary;

create trigger branches_set_updated_at
  before update on branches
  for each row execute function set_updated_at();
