-- 0016 — Storage bucket for vehicle images (dev/default provider).
-- Public read (image URLs are shared with buyers). Writes go through our upload
-- route with the service role, so no permissive object-write policy is needed.

insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true)
on conflict (id) do nothing;
