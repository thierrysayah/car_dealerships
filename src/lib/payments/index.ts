import { env } from "@/lib/config/env";
import { MockPaymentProvider } from "./mock-provider";
import type { PaymentProvider } from "./types";

export * from "./types";

/*
  Provider registry. The rest of the app calls getPaymentProvider() and never
  imports a concrete provider — swapping PAYMENT_PROVIDER is the only change
  needed to move from the mock to Stripe/Whish. Stripe/Whish adapters live in
  their own files (added when those integrations land) so their SDKs and secrets
  never leak into shared code.
*/

let cached: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (cached) return cached;

  switch (env.PAYMENT_PROVIDER) {
    case "mock":
      cached = new MockPaymentProvider();
      break;
    case "stripe":
      throw new Error(
        "Stripe provider is not implemented yet. Set PAYMENT_PROVIDER=mock for development.",
      );
    case "whish":
      throw new Error(
        "Whish provider is not implemented yet. Set PAYMENT_PROVIDER=mock for development.",
      );
    default:
      throw new Error(`Unknown PAYMENT_PROVIDER: ${env.PAYMENT_PROVIDER}`);
  }

  return cached;
}
