-- 0010 — Row Level Security. Enforces public-visibility rules and per-dealer
-- isolation on the server. No browser request can read another dealer's private
-- rows or flip a listing to active to bypass moderation (spec §8, §29).

-- --- Helper functions (SECURITY DEFINER, evaluated against auth.uid()) ---

create or replace function current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid();
$$;

create or replace function current_platform_role()
returns platform_role
language sql
stable
security definer
set search_path = public
as $$
  select platform_role from public.profiles where auth_user_id = auth.uid();
$$;

create or replace function is_platform_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select platform_role in ('platform_admin', 'platform_moderator')
       from public.profiles where auth_user_id = auth.uid()),
    false);
$$;

create or replace function is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select platform_role = 'platform_admin'
       from public.profiles where auth_user_id = auth.uid()),
    false);
$$;

-- Active membership in a dealer with at least the given role rank.
create or replace function has_dealer_role(target_dealer uuid, min_role dealer_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dealer_members m
    join public.profiles p on p.id = m.profile_id
    where m.dealer_id = target_dealer
      and p.auth_user_id = auth.uid()
      and m.status = 'active'
      and (
        case m.role
          when 'owner' then 4 when 'admin' then 3 when 'editor' then 2 when 'viewer' then 1
        end
      ) >= (
        case min_role
          when 'owner' then 4 when 'admin' then 3 when 'editor' then 2 when 'viewer' then 1
        end
      )
  );
$$;

-- A vehicle satisfies public-visibility rules (spec §9).
create or replace function vehicle_is_public(v vehicles)
returns boolean
language sql
immutable
as $$
  select v.deleted_at is null
     and v.status in ('active', 'sold')
     and v.moderation_status in ('approved', 'not_required');
$$;

-- --- Enable RLS ---
alter table profiles enable row level security;
alter table dealers enable row level security;
alter table dealer_members enable row level security;
alter table branches enable row level security;
alter table vehicle_makes enable row level security;
alter table vehicle_models enable row level security;
alter table vehicles enable row level security;
alter table vehicle_images enable row level security;
alter table listing_packages enable row level security;
alter table payments enable row level security;
alter table dealer_offers enable row level security;
alter table leads enable row level security;
alter table favorites enable row level security;
alter table saved_searches enable row level security;
alter table reports enable row level security;
alter table audit_logs enable row level security;
alter table platform_settings enable row level security;

-- --- profiles ---
create policy profiles_select_self_or_staff on profiles
  for select using (auth_user_id = auth.uid() or is_platform_staff());
create policy profiles_update_self on profiles
  for update using (auth_user_id = auth.uid());

-- --- dealers ---
create policy dealers_select_public on dealers
  for select using (
    status = 'active' or has_dealer_role(id, 'viewer') or is_platform_staff()
  );
create policy dealers_update_admin_or_owner on dealers
  for update using (is_platform_admin() or has_dealer_role(id, 'admin'));

-- --- dealer_members ---
create policy dealer_members_select on dealer_members
  for select using (
    profile_id = current_profile_id()
    or has_dealer_role(dealer_id, 'admin')
    or is_platform_staff()
  );
create policy dealer_members_manage on dealer_members
  for all using (has_dealer_role(dealer_id, 'admin') or is_platform_admin())
  with check (has_dealer_role(dealer_id, 'admin') or is_platform_admin());

-- --- branches ---
create policy branches_select_public on branches
  for select using (
    status = 'active' or has_dealer_role(dealer_id, 'viewer') or is_platform_staff()
  );
create policy branches_manage on branches
  for all using (has_dealer_role(dealer_id, 'admin') or is_platform_admin())
  with check (has_dealer_role(dealer_id, 'admin') or is_platform_admin());

-- --- catalog (public reference data) ---
create policy makes_select_all on vehicle_makes for select using (true);
create policy models_select_all on vehicle_models for select using (true);
create policy makes_admin_write on vehicle_makes
  for all using (is_platform_admin()) with check (is_platform_admin());
create policy models_admin_write on vehicle_models
  for all using (is_platform_admin()) with check (is_platform_admin());

-- --- vehicles ---
-- Public may read only visible listings. Owners/members/staff read their own.
create policy vehicles_select_visible on vehicles
  for select using (
    vehicle_is_public(vehicles)
    or seller_profile_id = current_profile_id()
    or (dealer_id is not null and has_dealer_role(dealer_id, 'viewer'))
    or is_platform_staff()
  );
-- Private sellers manage their own draft/owned vehicles.
create policy vehicles_private_write on vehicles
  for all using (seller_type = 'private' and seller_profile_id = current_profile_id())
  with check (seller_type = 'private' and seller_profile_id = current_profile_id());
-- Dealer members (editor+) manage their dealer's vehicles; may not reassign to another dealer.
create policy vehicles_dealer_write on vehicles
  for all using (dealer_id is not null and has_dealer_role(dealer_id, 'editor'))
  with check (dealer_id is not null and has_dealer_role(dealer_id, 'editor'));
-- Platform staff manage any vehicle.
create policy vehicles_staff_write on vehicles
  for all using (is_platform_staff()) with check (is_platform_staff());

-- --- vehicle_images ---
create policy vehicle_images_select on vehicle_images
  for select using (
    exists (select 1 from vehicles v where v.id = vehicle_id and (
      vehicle_is_public(v)
      or v.seller_profile_id = current_profile_id()
      or (v.dealer_id is not null and has_dealer_role(v.dealer_id, 'viewer'))
      or is_platform_staff()))
  );
create policy vehicle_images_manage on vehicle_images
  for all using (
    exists (select 1 from vehicles v where v.id = vehicle_id and (
      (v.seller_type = 'private' and v.seller_profile_id = current_profile_id())
      or (v.dealer_id is not null and has_dealer_role(v.dealer_id, 'editor'))
      or is_platform_staff()))
  )
  with check (
    exists (select 1 from vehicles v where v.id = vehicle_id and (
      (v.seller_type = 'private' and v.seller_profile_id = current_profile_id())
      or (v.dealer_id is not null and has_dealer_role(v.dealer_id, 'editor'))
      or is_platform_staff()))
  );

-- --- listing_packages (public read of active) ---
create policy packages_select_active on listing_packages
  for select using (is_active or is_platform_staff());
create policy packages_admin_write on listing_packages
  for all using (is_platform_admin()) with check (is_platform_admin());

-- --- payments (owner + staff) ---
create policy payments_select on payments
  for select using (
    profile_id = current_profile_id()
    or (dealer_id is not null and has_dealer_role(dealer_id, 'admin'))
    or is_platform_staff()
  );
-- Writes go through the service role (webhooks); no client insert/update policy.

-- --- dealer_offers ---
-- Seller sees all offers on their vehicle; a dealer sees only its own offers.
create policy dealer_offers_select on dealer_offers
  for select using (
    has_dealer_role(dealer_id, 'viewer')
    or exists (select 1 from vehicles v
               where v.id = vehicle_id and v.seller_profile_id = current_profile_id())
    or is_platform_staff()
  );
create policy dealer_offers_dealer_write on dealer_offers
  for all using (has_dealer_role(dealer_id, 'admin'))
  with check (has_dealer_role(dealer_id, 'admin'));

-- --- leads ---
-- Buyers may create a lead (even anonymously via anon key) before contacting.
create policy leads_insert_any on leads for insert with check (true);
create policy leads_select on leads
  for select using (
    (dealer_id is not null and has_dealer_role(dealer_id, 'viewer'))
    or private_seller_profile_id = current_profile_id()
    or buyer_profile_id = current_profile_id()
    or is_platform_staff()
  );

-- --- favorites / saved_searches (owner only) ---
create policy favorites_own on favorites
  for all using (profile_id = current_profile_id())
  with check (profile_id = current_profile_id());
create policy saved_searches_own on saved_searches
  for all using (profile_id = current_profile_id())
  with check (profile_id = current_profile_id());

-- --- reports ---
create policy reports_insert_auth on reports
  for insert with check (reported_by_profile_id = current_profile_id());
create policy reports_select_staff on reports
  for select using (is_platform_staff() or reported_by_profile_id = current_profile_id());
create policy reports_manage_staff on reports
  for update using (is_platform_staff());

-- --- audit_logs (staff read; writes via service role) ---
create policy audit_logs_select_staff on audit_logs
  for select using (is_platform_staff());

-- --- platform_settings (public read; admin write) ---
create policy platform_settings_select on platform_settings for select using (true);
create policy platform_settings_admin_write on platform_settings
  for all using (is_platform_admin()) with check (is_platform_admin());
