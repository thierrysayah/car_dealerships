import type { Currency } from "@/types/enums";

/*
  Provider-independent payment layer (spec §13). Listing logic depends only on
  this interface — never on Stripe/Whish directly — so the concrete provider can
  be swapped by changing PAYMENT_PROVIDER. Money is always integer minor units.
*/

export type PaymentEventStatus = "succeeded" | "failed" | "cancelled";

export interface CreateCheckoutSessionInput {
  /** Our internal payment record id — round-tripped via provider metadata. */
  paymentId: string;
  amountMinor: number;
  currency: Currency;
  /** Human description shown on the hosted checkout, e.g. "Standard private listing". */
  description: string;
  successUrl: string;
  cancelUrl: string;
  /** Opaque metadata echoed back on the webhook (e.g. vehicleId, profileId). */
  metadata?: Record<string, string>;
}

export interface CheckoutSession {
  providerSessionId: string;
  providerPaymentId: string;
  /** Where to send the buyer to complete payment. */
  checkoutUrl: string;
}

export interface VerifyWebhookInput {
  /** Raw request body (unparsed) — required for signature verification. */
  rawBody: string;
  signature: string | null;
}

export interface VerifiedPaymentEvent {
  /** Stable id for this event — used for webhook idempotency. */
  eventId: string;
  providerPaymentId: string;
  providerSessionId: string | null;
  paymentId: string;
  status: PaymentEventStatus;
  amountMinor: number;
  currency: Currency;
  metadata: Record<string, string>;
}

export interface RefundInput {
  providerPaymentId: string;
  amountMinor?: number; // full refund when omitted
  reason?: string;
}

export interface RefundResult {
  providerRefundId: string;
  amountMinor: number;
  status: "succeeded" | "pending" | "failed";
}

export interface PaymentStatusResult {
  providerPaymentId: string;
  status: PaymentEventStatus | "pending";
  amountMinor: number;
  currency: Currency;
}

export class WebhookVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookVerificationError";
  }
}

export interface PaymentProvider {
  readonly name: string;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSession>;
  verifyWebhook(input: VerifyWebhookInput): Promise<VerifiedPaymentEvent>;
  getPaymentStatus(providerPaymentId: string): Promise<PaymentStatusResult>;
  issueRefund?(input: RefundInput): Promise<RefundResult>;
}
