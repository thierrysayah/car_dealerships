import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Currency } from "@/types/enums";
import {
  WebhookVerificationError,
  type CheckoutSession,
  type CreateCheckoutSessionInput,
  type PaymentProvider,
  type PaymentStatusResult,
  type RefundInput,
  type RefundResult,
  type VerifiedPaymentEvent,
  type VerifyWebhookInput,
} from "./types";

/*
  Development payment provider. Simulates a hosted checkout + signed webhook with
  zero external credentials, so the whole draft → pay → moderate flow is testable
  offline. It exercises the SAME contract Stripe/Whish will implement: signed
  webhooks, idempotent events, minor-unit amounts. Nothing here is trusted from
  the browser — the webhook (below) is what drives listing state.
*/

const MOCK_SECRET = process.env.PAYMENT_WEBHOOK_SECRET || "mock_dev_webhook_secret";

interface MockWebhookPayload {
  eventId: string;
  paymentId: string;
  providerPaymentId: string;
  providerSessionId: string;
  status: "succeeded" | "failed" | "cancelled";
  amountMinor: number;
  currency: Currency;
  metadata: Record<string, string>;
}

export function signPayload(rawBody: string, secret = MOCK_SECRET): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

/** Build a signed webhook request body — used by the mock checkout to emulate the provider callback. */
export function buildSignedWebhook(payload: MockWebhookPayload): {
  rawBody: string;
  signature: string;
} {
  const rawBody = JSON.stringify(payload);
  return { rawBody, signature: signPayload(rawBody) };
}

export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock";

  async createCheckoutSession(
    input: CreateCheckoutSessionInput,
  ): Promise<CheckoutSession> {
    const providerPaymentId = `mock_pi_${randomUUID()}`;
    const providerSessionId = `mock_cs_${randomUUID()}`;

    // Hosted-checkout stand-in served by the app itself.
    const url = new URL("/payment/mock-checkout", new URL(input.successUrl).origin);
    url.searchParams.set("payment_id", input.paymentId);
    url.searchParams.set("provider_payment_id", providerPaymentId);
    url.searchParams.set("provider_session_id", providerSessionId);
    url.searchParams.set("amount_minor", String(input.amountMinor));
    url.searchParams.set("currency", input.currency);
    url.searchParams.set("description", input.description);
    url.searchParams.set("success_url", input.successUrl);
    url.searchParams.set("cancel_url", input.cancelUrl);
    if (input.metadata) url.searchParams.set("metadata", JSON.stringify(input.metadata));

    return { providerPaymentId, providerSessionId, checkoutUrl: url.toString() };
  }

  async verifyWebhook(input: VerifyWebhookInput): Promise<VerifiedPaymentEvent> {
    if (!input.signature) {
      throw new WebhookVerificationError("Missing webhook signature.");
    }
    const expected = signPayload(input.rawBody);
    const a = Buffer.from(expected);
    const b = Buffer.from(input.signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new WebhookVerificationError("Invalid webhook signature.");
    }

    let payload: MockWebhookPayload;
    try {
      payload = JSON.parse(input.rawBody) as MockWebhookPayload;
    } catch {
      throw new WebhookVerificationError("Malformed webhook body.");
    }

    return {
      eventId: payload.eventId,
      providerPaymentId: payload.providerPaymentId,
      providerSessionId: payload.providerSessionId ?? null,
      paymentId: payload.paymentId,
      status: payload.status,
      amountMinor: payload.amountMinor,
      currency: payload.currency,
      metadata: payload.metadata ?? {},
    };
  }

  async getPaymentStatus(providerPaymentId: string): Promise<PaymentStatusResult> {
    // The mock provider keeps no server-side ledger; reconciliation is done
    // against our own payments table. Report pending for unknown ids.
    return {
      providerPaymentId,
      status: "pending",
      amountMinor: 0,
      currency: "USD",
    };
  }

  async issueRefund(input: RefundInput): Promise<RefundResult> {
    return {
      providerRefundId: `mock_re_${randomUUID()}`,
      amountMinor: input.amountMinor ?? 0,
      status: "succeeded",
    };
  }
}
