-- 0008 — Platform: audit_logs, platform_settings (spec §7.16–7.17).

-- 7.16 audit_logs
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_profile_id uuid references profiles (id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  before_json jsonb,
  after_json jsonb,
  reason text,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on audit_logs (entity_type, entity_id);
create index audit_logs_actor_idx on audit_logs (actor_profile_id);
create index audit_logs_created_idx on audit_logs (created_at desc);

-- 7.17 platform_settings (key/value config used across the app)
create table platform_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value_json jsonb not null,
  updated_by uuid references profiles (id),
  updated_at timestamptz not null default now()
);

create trigger platform_settings_set_updated_at
  before update on platform_settings
  for each row execute function set_updated_at();
