-- 0011 — Public vehicle view. Omits VIN and plate_number so sensitive fields are
-- never selectable through the public read path (spec §7.7, §29). security_invoker
-- means base-table RLS still applies to anon callers.

create view public_vehicles
with (security_invoker = true)
as
select
  v.id,
  v.listing_reference,
  v.slug,
  v.seller_type,
  v.dealer_id,
  v.seller_profile_id,
  v.branch_id,
  v.make_id,
  v.model_id,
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
  v.featured_status,
  v.creation_source,
  v.publication_source,
  v.published_at,
  v.expires_at,
  v.created_at
  -- NOTE: plate_number and vin are deliberately excluded.
from vehicles v;

grant select on public_vehicles to anon, authenticated;
