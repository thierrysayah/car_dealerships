-- 0002 — Shared functions and triggers.

-- Keep updated_at fresh on any row update.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Human-readable, unique listing reference, e.g. "LB-4F9K2".
create sequence if not exists listing_reference_seq;

create or replace function gen_listing_reference()
returns text
language plpgsql
as $$
declare
  n bigint;
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; -- no ambiguous chars
  out text := '';
  base int := length(alphabet);
begin
  n := nextval('listing_reference_seq') + 100000; -- offset so early refs aren't tiny
  while n > 0 loop
    out := substr(alphabet, (n % base)::int + 1, 1) || out;
    n := n / base;
  end loop;
  return 'LB-' || out;
end;
$$;
