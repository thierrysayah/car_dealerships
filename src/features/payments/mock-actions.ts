"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { env } from "@/lib/config/env";
import { buildSignedWebhook } from "@/lib/payments/mock-provider";
import type { Currency } from "@/types/enums";

/*
  Emulates the provider server calling our webhook. Runs only for PAYMENT_PROVIDER
  =mock. Builds a signed event and POSTs it to the real webhook route, so the mock
  path exercises the same signature verification + idempotency as production.
*/

export interface MockCheckoutInput {
  paymentId: string;
  providerPaymentId: string;
  providerSessionId: string;
  amountMinor: number;
  currency: Currency;
  metadata: Record<string, string>;
  successUrl: string;
  cancelUrl: string;
}

export async function completeMockCheckout(
  input: MockCheckoutInput,
  outcome: "succeeded" | "cancelled",
) {
  const { rawBody, signature } = buildSignedWebhook({
    eventId: randomUUID(),
    paymentId: input.paymentId,
    providerPaymentId: input.providerPaymentId,
    providerSessionId: input.providerSessionId,
    status: outcome,
    amountMinor: input.amountMinor,
    currency: input.currency,
    metadata: input.metadata,
  });

  const res = await fetch(`${env.NEXT_PUBLIC_APP_URL}/api/payments/webhook/mock`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-webhook-signature": signature },
    body: rawBody,
  });

  if (!res.ok) {
    throw new Error("The test payment could not be processed.");
  }

  redirect(outcome === "succeeded" ? input.successUrl : input.cancelUrl);
}
