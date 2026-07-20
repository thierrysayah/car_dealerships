-- 0013 — Column-level protection for VIN and plate_number (spec §7.7, §29).
-- RLS is row-level; to keep these two columns from ever being selectable by
-- public/logged-in roles we drop table-wide SELECT and grant every OTHER column
-- explicitly. RLS still filters which rows are visible. The service_role (used
-- by admin/webhook server code) bypasses this and retains full access.

revoke select on vehicles from anon, authenticated;

grant select (
  id, listing_reference, slug, seller_type, dealer_id, seller_profile_id, branch_id,
  make_id, model_id, trim, year, price_minor, currency, negotiable, mileage, mileage_unit,
  transmission, fuel_type, body_type, drivetrain, engine_size, cylinders, exterior_color,
  interior_color, condition, ownership_status, number_of_owners, accident_history,
  service_history, registration_location, description, city, status, moderation_status,
  payment_status, featured_status, created_by_profile_id, last_modified_by_profile_id,
  creation_source, publication_source, published_by_profile_id, published_at, expires_at,
  reserved_at, sold_at, rejected_reason, moderation_notes, publication_override_reason,
  created_at, updated_at, deleted_at
) on vehicles to anon, authenticated;
