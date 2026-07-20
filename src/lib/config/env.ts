import { z } from "zod";

/*
  Environment validation. Fails loudly at startup so misconfiguration surfaces
  immediately instead of at request time. Provider secrets (Stripe/Whish) are
  intentionally optional here — they belong to their own adapter modules and are
  validated there when that provider is selected.
*/

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3200"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),

  // Payments — provider-independent. Mock provider needs no secrets.
  PAYMENT_PROVIDER: z.enum(["mock", "stripe", "whish"]).default("mock"),

  // Platform behaviour flags (spec §34).
  DEFAULT_LOCALE: z.string().default("en"),
  SUPPORTED_CURRENCIES: z.string().default("USD,LBP"),
  DEFAULT_DEALER_PUBLICATION_POLICY: z
    .enum(["direct_publish", "moderate_dealer_submissions", "moderate_all_inventory"])
    .default("moderate_dealer_submissions"),
  ALLOW_ADMIN_PUBLICATION_OVERRIDE: z
    .enum(["true", "false"])
    .default("true"),
  REQUIRE_PUBLICATION_OVERRIDE_REASON: z
    .enum(["true", "false"])
    .default("true"),
  ENFORCE_MODERATION_SEPARATION_OF_DUTIES: z
    .enum(["true", "false"])
    .default("true"),

  CRON_SECRET: z.string().optional(),
  ADMIN_BOOTSTRAP_EMAIL: z.string().email().optional(),
});

// Treat empty-string env vars (common in .env files) as unset, so optional
// fields with format rules (email/url) don't fail on a blank value.
const cleanedEnv = Object.fromEntries(
  Object.entries(process.env).map(([k, v]) => [k, v === "" ? undefined : v]),
);

const parsed = serverSchema.safeParse(cleanedEnv);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(`Invalid environment variables:\n${issues}`);
}

const raw = parsed.data;

function toBool(v: "true" | "false"): boolean {
  return v === "true";
}

export const env = {
  ...raw,
  ALLOW_ADMIN_PUBLICATION_OVERRIDE: toBool(raw.ALLOW_ADMIN_PUBLICATION_OVERRIDE),
  REQUIRE_PUBLICATION_OVERRIDE_REASON: toBool(raw.REQUIRE_PUBLICATION_OVERRIDE_REASON),
  ENFORCE_MODERATION_SEPARATION_OF_DUTIES: toBool(
    raw.ENFORCE_MODERATION_SEPARATION_OF_DUTIES,
  ),
  SUPPORTED_CURRENCIES: raw.SUPPORTED_CURRENCIES.split(",").map((c) => c.trim()),
} as const;

export type Env = typeof env;
