-- 0017 — Allow price_minor to be null for drafts.
-- A listing is built step-by-step; price is entered after vehicle identity, so a
-- freshly created draft has no price yet. Presence is enforced at submission time
-- (validateSubmittable + checkout), not by the column. The >= 0 check still holds
-- for non-null values.

alter table vehicles alter column price_minor drop not null;
