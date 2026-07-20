-- Seed data (spec §35). Realistic but fictional Lebanese data, no real numbers.
-- Runs after migrations via `supabase db reset`. Idempotent-ish: safe on a fresh DB.
--
-- Seed profiles use auth_user_id = null so this runs without creating auth users.
-- To let a seeded person sign in, register with their email and link the profile
-- (see README → Admin bootstrap).

-- --- Profiles ---
insert into profiles (id, platform_role, full_name, email, phone, whatsapp_number, city, is_verified) values
  ('00000000-0000-0000-0000-0000000000a1', 'platform_admin',     'Platform Admin', 'admin@sayarat.example',     '+961 1 000 001', '+96170000001', 'Beirut', true),
  ('00000000-0000-0000-0000-0000000000a2', 'platform_moderator', 'Mod Team',       'mod@sayarat.example',       '+961 1 000 002', '+96170000002', 'Beirut', true),
  ('00000000-0000-0000-0000-0000000000b1', 'dealer_admin',       'Anwar Owner',    'owner@anwarmotors.example', '+961 1 000 100', '+96170000100', 'Beirut', true),
  ('00000000-0000-0000-0000-0000000000b2', 'dealer_admin',       'Cedars Owner',   'owner@cedarsauto.example',  '+961 4 000 200', '+96171000200', 'Zahle',  true),
  ('00000000-0000-0000-0000-0000000000c1', 'private_seller',     'Rami K.',        'rami@example.com',          '+961 76 000 300','+96176000300', 'Tripoli', false),
  ('00000000-0000-0000-0000-0000000000c2', 'private_seller',     'Nour A.',        'nour@example.com',          '+961 71 000 400','+96171000400', 'Saida',   false)
on conflict (id) do nothing;

-- --- Makes ---
insert into vehicle_makes (id, name, slug, sort_order) values
  ('10000000-0000-0000-0000-000000000001', 'Toyota',        'toyota', 1),
  ('10000000-0000-0000-0000-000000000002', 'Mercedes-Benz', 'mercedes-benz', 2),
  ('10000000-0000-0000-0000-000000000003', 'Volkswagen',    'volkswagen', 3),
  ('10000000-0000-0000-0000-000000000004', 'Honda',         'honda', 4),
  ('10000000-0000-0000-0000-000000000005', 'Kia',           'kia', 5),
  ('10000000-0000-0000-0000-000000000006', 'Hyundai',       'hyundai', 6)
on conflict (id) do nothing;

-- --- Models ---
insert into vehicle_models (id, make_id, name, slug, sort_order) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Land Cruiser Prado', 'land-cruiser-prado', 1),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Hilux',              'hilux', 2),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'RAV4',               'rav4', 3),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'C 200',              'c-200', 1),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'Golf GTI',           'golf-gti', 1),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000004', 'Civic',              'civic', 1),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000005', 'Picanto',            'picanto', 1),
  ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000006', 'Tucson',             'tucson', 1)
on conflict (id) do nothing;

-- --- Listing package (spec §35: one USD 5 package) ---
insert into listing_packages (id, name, slug, description, seller_type, price_minor, currency, duration_days, image_limit, includes_featured_placement) values
  ('30000000-0000-0000-0000-000000000001', 'Standard private listing', 'standard-private',
   'Standard marketplace placement for a private sale.', 'private', 500, 'USD', 30, 20, false)
on conflict (id) do nothing;

-- --- Dealers (different policies per spec §35) ---
insert into dealers (id, name, slug, legal_name, description, phone, whatsapp_number, email, website_url, city, address, verification_status, listing_publication_policy, is_featured, status) values
  ('40000000-0000-0000-0000-000000000001', 'Anwar Motors', 'anwar-motors', 'Anwar Motors SARL',
   'Family-run showroom in Sin El Fil since 1998. Every car inspected in-house.',
   '+961 1 000 100', '+96170000100', 'sales@anwarmotors.example', 'https://anwarmotors.example',
   'Beirut', 'Sin El Fil, Horsh Tabet', 'verified', 'direct_publish', true, 'active'),
  ('40000000-0000-0000-0000-000000000002', 'Cedars Auto', 'cedars-auto', 'Cedars Automotive Trading',
   'Specialists in low-mileage SUVs and pickups sourced from the Gulf.',
   '+961 4 000 200', '+96171000200', 'hello@cedarsauto.example', null,
   'Zahle', 'Boulevard, Zahle', 'verified', 'moderate_dealer_submissions', false, 'active')
on conflict (id) do nothing;

-- --- Branches ---
insert into branches (id, dealer_id, name, phone, whatsapp_number, city, address, is_primary) values
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'Sin El Fil (Main)', '+961 1 000 100', '+96170000100', 'Beirut',  'Sin El Fil, Horsh Tabet', true),
  ('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000001', 'Jounieh',           '+961 9 000 100', '+96170000101', 'Jounieh', 'Highway, near Casino du Liban', false),
  ('50000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', 'Zahle (Main)',      '+961 4 000 200', '+96171000200', 'Zahle',   'Boulevard, Zahle', true)
on conflict (id) do nothing;

-- --- Dealer memberships ---
insert into dealer_members (dealer_id, profile_id, role, status, accepted_at) values
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000b1', 'owner', 'active', now()),
  ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000b2', 'owner', 'active', now())
on conflict (dealer_id, profile_id) do nothing;

-- --- Vehicles ---
-- Dealer listings (Anwar: direct_publish → active/not_required)
insert into vehicles (id, listing_reference, slug, seller_type, dealer_id, seller_profile_id, branch_id, make_id, model_id, trim, year,
  price_minor, currency, negotiable, mileage, transmission, fuel_type, body_type, drivetrain, engine_size, cylinders,
  exterior_color, interior_color, condition, number_of_owners, service_history, description, city,
  status, moderation_status, payment_status, creation_source, publication_source, created_by_profile_id, published_by_profile_id, published_at)
values
  ('60000000-0000-0000-0000-000000000001', 'LB-4F9K2', 'toyota-land-cruiser-prado-2021', 'dealer',
   '40000000-0000-0000-0000-000000000001', null, '50000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'TXL', 2021,
   3700000, 'USD', true, 78400, 'automatic', 'petrol', 'suv', '4wd', '2.7L', 4, 'Pearl White', 'Beige', 'excellent', 1,
   'Full Toyota service history', 'One owner, agency-maintained Prado. New tyres, ready to drive.', 'Beirut',
   'active', 'not_required', 'not_required', 'dealer_user', 'dealer_direct',
   '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000b1', now() - interval '10 days'),

  ('60000000-0000-0000-0000-000000000002', 'LB-3P8Q1', 'mercedes-benz-c-200-2020', 'dealer',
   '40000000-0000-0000-0000-000000000001', null, '50000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000004', 'AMG Line', 2020,
   2950000, 'USD', true, 41000, 'automatic', 'petrol', 'sedan', 'rwd', '2.0L', 4, 'Obsidian Black', 'Black', 'excellent', 1,
   null, 'Clean C 200 AMG Line, agency maintained.', 'Jounieh',
   'active', 'not_required', 'not_required', 'dealer_user', 'dealer_direct',
   '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000b1', now() - interval '6 days'),

  -- Admin-created dealer vehicle (spec §35: at least one). Belongs to the dealership, not the admin.
  ('60000000-0000-0000-0000-000000000003', 'LB-9K5T7', 'toyota-hilux-2022', 'dealer',
   '40000000-0000-0000-0000-000000000002', null, '50000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'Adventure', 2022,
   4200000, 'USD', false, 33000, 'manual', 'diesel', 'pickup', '4wd', '2.8L', 4, 'Silver', 'Grey', 'excellent', 1,
   null, 'Low-mileage Hilux Adventure, added by the Sayarat team on behalf of Cedars Auto.', 'Zahle',
   'active', 'not_required', 'not_required', 'platform_admin', 'admin_direct',
   '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1', now() - interval '3 days'),

  -- Dealer vehicle awaiting moderation (Cedars policy = moderate_dealer_submissions). Not public.
  ('60000000-0000-0000-0000-000000000004', 'LB-2W6L8', 'toyota-rav4-2021', 'dealer',
   '40000000-0000-0000-0000-000000000002', null, '50000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', 'Hybrid', 2021,
   3150000, 'USD', true, 54000, 'cvt', 'hybrid', 'suv', 'awd', '2.5L', 4, 'Blue', 'Black', 'good', 1,
   null, 'RAV4 Hybrid submitted for review.', 'Zahle',
   'pending_review', 'pending', 'not_required', 'dealer_user', null,
   '00000000-0000-0000-0000-0000000000b2', null, null),

  -- Private listings (paid + approved → public)
  ('60000000-0000-0000-0000-000000000005', 'LB-6R1N3', 'honda-civic-2018', 'private',
   null, '00000000-0000-0000-0000-0000000000c1', null, '10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000006', 'EX', 2018,
   1350000, 'USD', true, 89000, 'automatic', 'petrol', 'sedan', 'fwd', '1.5L', 4, 'Grey', 'Black', 'good', 2,
   null, 'Reliable daily driver, recently serviced. New brakes and battery.', 'Tripoli',
   'active', 'approved', 'paid', 'private_seller', 'moderation_approval',
   '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a2', now() - interval '9 days'),

  ('60000000-0000-0000-0000-000000000006', 'LB-8D4V9', 'kia-picanto-2020', 'private',
   null, '00000000-0000-0000-0000-0000000000c2', null, '10000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000007', 'LX', 2020,
   890000, 'USD', false, 47000, 'automatic', 'petrol', 'hatchback', 'fwd', '1.2L', 4, 'White', 'Grey', 'excellent', 1,
   null, 'Low mileage city car, very economical. First owner, no accidents.', 'Saida',
   'active', 'approved', 'paid', 'private_seller', 'moderation_approval',
   '00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000a2', now() - interval '4 days')
on conflict (id) do nothing;

-- Set expiry on the paid private listings (30 days from publication).
update vehicles set expires_at = published_at + interval '30 days'
  where id in ('60000000-0000-0000-0000-000000000005', '60000000-0000-0000-0000-000000000006');

-- --- A sample payment for one private listing ---
insert into payments (id, profile_id, vehicle_id, listing_package_id, provider, type, amount_minor, currency, status, paid_at) values
  ('70000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000c1',
   '60000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000001',
   'mock', 'private_listing', 500, 'USD', 'succeeded', now() - interval '9 days')
on conflict (id) do nothing;

-- --- A sample dealer offer on a private listing ---
insert into dealer_offers (id, vehicle_id, dealer_id, submitted_by_profile_id, amount_minor, currency, message, status, expires_at) values
  ('80000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000005',
   '40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000b1',
   1250000, 'USD', 'Interested in your Civic — can offer cash today.', 'active', now() + interval '14 days')
on conflict (id) do nothing;

-- --- A sample lead ---
insert into leads (id, vehicle_id, dealer_id, buyer_name, buyer_phone, source, channel, status) values
  ('90000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000001', 'Walk-in buyer', '+96170123123', 'marketplace', 'whatsapp', 'new')
on conflict (id) do nothing;
