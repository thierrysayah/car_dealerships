-- 0012 — Default platform_settings (spec §7.17). Idempotent; safe to re-run.
-- These are read at runtime so behaviour is configurable without a deploy.

insert into platform_settings (key, value_json) values
  ('default_listing_duration_days', '30'::jsonb),
  ('default_image_limit', '20'::jsonb),
  ('offer_expiration_days', '14'::jsonb),
  ('available_currencies', '["USD","LBP"]'::jsonb),
  ('private_listing_price_minor', '500'::jsonb),
  ('private_listing_currency', '"USD"'::jsonb),
  ('expiration_warning_days', '[7,1]'::jsonb),
  ('seller_contact_visibility', '"public"'::jsonb),
  ('default_dealer_publication_policy', '"moderate_dealer_submissions"'::jsonb),
  ('allow_admin_publication_override', 'true'::jsonb),
  ('require_publication_override_reason', 'true'::jsonb),
  ('enforce_moderation_separation_of_duties', 'true'::jsonb)
on conflict (key) do nothing;
