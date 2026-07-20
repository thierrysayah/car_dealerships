-- 0015 — Public read model.
--
-- Replaces the thin public_vehicles view with an enriched, flat read model the
-- marketplace can query WITHOUT PostgREST embeds (which need table-level grants
-- and can't reach RLS-protected profiles for seller contact).
--
-- This view is SECURITY DEFINER (default; owned by the migration role, so it is
-- not subject to the base tables' RLS) and carries its OWN public-visibility
-- filter in the WHERE clause. It exposes:
--   * every safe vehicle column (never vin / plate_number)
--   * make + model names, dealer summary
--   * a masked private-seller contact (first name + last initial) so buyers can
--     WhatsApp/call without the full profile ever being exposed
--   * images as an ordered jsonb array
-- Only rows that are genuinely public appear, so granting SELECT to anon is safe.

drop view if exists public_vehicles;

create view public_vehicles as
select
  v.id,
  v.listing_reference,
  v.slug,
  v.seller_type,
  v.dealer_id,
  v.branch_id,
  mk.name as make,
  md.name as model,
  v.trim,
  v.year,
  v.price_minor,
  v.currency,
  v.negotiable,
  v.mileage,
  v.mileage_unit,
  v.transmission,
  v.fuel_type,
  v.body_type,
  v.drivetrain,
  v.engine_size,
  v.cylinders,
  v.exterior_color,
  v.interior_color,
  v.condition,
  v.number_of_owners,
  v.accident_history,
  v.service_history,
  v.registration_location,
  v.description,
  v.city,
  v.status,
  v.moderation_status,
  v.payment_status,
  v.featured_status,
  v.creation_source,
  v.publication_source,
  v.published_at,
  v.expires_at,
  v.created_at,
  -- Dealer summary (null for private listings)
  d.name as dealer_name,
  d.slug as dealer_slug,
  d.city as dealer_city,
  d.phone as dealer_phone,
  d.whatsapp_number as dealer_whatsapp,
  (d.verification_status = 'verified') as dealer_verified,
  -- Masked private-seller contact (null for dealer listings)
  case
    when v.seller_type <> 'private' then null
    when p.full_name is null or p.full_name = '' then 'Private seller'
    else initcap(split_part(p.full_name, ' ', 1)) ||
         coalesce(' ' || upper(left(nullif(split_part(p.full_name, ' ', 2), ''), 1)) || '.', '')
  end as seller_display_name,
  case when v.seller_type = 'private' then coalesce(p.city, v.city) end as seller_city,
  case when v.seller_type = 'private' then p.phone end as seller_phone,
  case when v.seller_type = 'private' then p.whatsapp_number end as seller_whatsapp,
  case when v.seller_type = 'private' then p.is_verified else false end as seller_verified,
  -- Ordered images
  coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', vi.id,
        'image_url', vi.image_url,
        'thumbnail_url', vi.thumbnail_url,
        'alt_text', vi.alt_text,
        'display_order', vi.display_order,
        'is_primary', vi.is_primary
      ) order by vi.display_order
    )
    from vehicle_images vi
    where vi.vehicle_id = v.id and vi.moderation_status <> 'rejected'
  ), '[]'::jsonb) as images
from vehicles v
  join vehicle_makes mk on mk.id = v.make_id
  join vehicle_models md on md.id = v.model_id
  left join dealers d on d.id = v.dealer_id
  left join profiles p on p.id = v.seller_profile_id
where v.deleted_at is null
  and v.status in ('active', 'sold')
  and v.moderation_status in ('approved', 'not_required');

grant select on public_vehicles to anon, authenticated;

-- With the marketplace reading exclusively through this definer-owned view,
-- anonymous users no longer need (or get) direct access to the base table — so
-- vin/plate are now genuinely unreachable by anon. Authenticated users keep base
-- access via RLS (their own listings / dashboards, which legitimately show vin).
revoke select on vehicles from anon;
