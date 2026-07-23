-- 0018 — Lightweight in-app analytics events (page views / visitors).
-- Powers per-dealer dashboards without an external tool. PostHog stays for
-- product analytics later (Phase 5). Stores a hashed session key (no raw IP, no
-- PII). Anyone may log a view; only the owning dealer + platform staff may read.

create type analytics_event_type as enum ('vehicle_view', 'storefront_view');

create table analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type analytics_event_type not null,
  vehicle_id uuid references vehicles (id) on delete set null,
  dealer_id uuid references dealers (id) on delete set null,
  source text,                 -- marketplace | storefront | search | direct
  session_hash text,           -- sha256(ip + ua + day + salt); dedupes visitors, not a person
  created_at timestamptz not null default now()
);

create index analytics_events_dealer_idx on analytics_events (dealer_id, created_at desc);
create index analytics_events_vehicle_idx on analytics_events (vehicle_id, created_at desc);
create index analytics_events_type_idx on analytics_events (event_type);

alter table analytics_events enable row level security;

-- Any visitor (anon included) may record a view.
create policy analytics_events_insert on analytics_events
  for insert with check (true);

-- Only the owning dealer's members (viewer+) and platform staff may read.
create policy analytics_events_select on analytics_events
  for select using (
    (dealer_id is not null and has_dealer_role(dealer_id, 'viewer'))
    or is_platform_staff()
  );
