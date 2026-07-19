-- 0004 — Vehicle catalog: makes and models (spec §7.5–7.6).

create table vehicle_makes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  sort_order int not null default 0
);
create index vehicle_makes_active_idx on vehicle_makes (is_active, sort_order);

create table vehicle_models (
  id uuid primary key default gen_random_uuid(),
  make_id uuid not null references vehicle_makes (id) on delete cascade,
  name text not null,
  slug text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  unique (make_id, slug)
);
create index vehicle_models_make_idx on vehicle_models (make_id, is_active);
