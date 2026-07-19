# Sayarat — Used-Car Marketplace for Lebanon

A production-grade MVP marketplace for used cars in Lebanon, serving private sellers,
dealerships, buyers, moderators, and platform admins. Built as a modular monolith on Next.js
(App Router) + Supabase, with a provider-independent payment layer.

> **Status:** Phase 1 (Foundation) is implemented — database schema, RLS, auth, the
> publication-policy service, and the public marketplace (home, `/cars`, vehicle detail,
> dealer storefronts) built on the *Instrument / Spec-sheet* design system. Later phases
> (private-listing wizard + payments, dealer tools, admin inventory, operations) are scoped in
> `docs/project_spec.md` and the plan.

## Design system

The UI is the **Instrument / Spec-sheet** direction: an automotive-data aesthetic where trust
comes from presenting hard specs precisely, like a vehicle registration tag. Deep petrol-teal
chrome, a single amber signal reserved for price + primary CTA, a condensed grotesque display
face, and a monospace with tabular figures for all data (price, mileage, listing references).
Tokens live in [`src/app/globals.css`](src/app/globals.css).

## Tech stack

- **App:** Next.js 16 (App Router, Server Components), React 19, TypeScript (strict), Tailwind v4
- **Backend:** Supabase (Postgres, Auth, Row Level Security, migrations)
- **Payments:** provider-independent interface; **mock provider** first (no credentials), Stripe/Whish adapters later
- **Testing:** Vitest (unit)

## Local setup

### 1. Install and run (public marketplace, no backend needed)

```bash
npm install
cp .env.example .env.local   # defaults are fine to start
npm run dev
```

Without Supabase configured, the app runs on **fixture data** so the public marketplace is fully
browsable. Open http://localhost:3000.

### 2. Provision Supabase (real data + auth)

```bash
# Install the Supabase CLI, then from the repo root:
supabase init          # if supabase/config.toml does not exist yet
supabase start         # local Postgres + Auth
supabase db reset      # applies supabase/migrations/* then supabase/seed.sql
```

Copy the local API URL + anon/service keys into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Restart `npm run dev`; the app now reads from Postgres and enforces RLS.

### Migration order

Migrations in [`supabase/migrations`](supabase/migrations) are numbered and applied in order:
extensions/enums → functions → identity → catalog → vehicles → commerce → engagement → platform →
auth hooks → RLS → public view → platform defaults. See the plan for the rationale.

### Admin bootstrap

Seed profiles are created with `auth_user_id = null` so the seed runs without auth users. To sign
in as a seeded person (e.g. the platform admin `admin@sayarat.example`), register with that email,
then link the auth user to the seeded profile by setting `profiles.auth_user_id`. Automating this
via `ADMIN_BOOTSTRAP_EMAIL` is a later-phase task.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests (Vitest) |

## Architecture notes

- **Data isolation:** every dealer-owned row is scoped by `dealer_id`; RLS policies
  ([`0010_rls.sql`](supabase/migrations/0010_rls.sql)) prevent cross-dealer reads and block a
  browser from setting `status = active` to bypass moderation. VIN/plate are excluded from the
  public read path ([`public_vehicles`](supabase/migrations/0011_public_view.sql)).
- **Publication policy:** the single source of truth is
  [`src/lib/dealer-policies`](src/lib/dealer-policies/index.ts) (pure + unit-tested), exposing
  `resolveDealerPublicationAction`, `canDealerUserPublishDirectly`, `canAdminPublishDirectly`,
  `requiresModeration`, `canUsePublicationOverride`. Never duplicated across routes.
- **Money:** integer minor units only, via [`src/lib/money`](src/lib/money/index.ts). No floats.
- **Payments:** provider-independent boundary; `PAYMENT_PROVIDER=mock` needs no credentials.
- **Search:** kept out of components in [`src/services`](src/services) + [`src/repositories`](src/repositories) so it can be swapped for a search engine later.

## Environment variables

See [`.env.example`](.env.example). Environment is validated at startup in
[`src/lib/config/env.ts`](src/lib/config/env.ts) — missing/invalid values fail loudly.
