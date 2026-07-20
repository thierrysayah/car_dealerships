import { describe, expect, it } from "vitest";
import {
  MockPaymentProvider,
  buildSignedWebhook,
  signPayload,
} from "./mock-provider";
import { WebhookVerificationError } from "./types";

const provider = new MockPaymentProvider();

describe("MockPaymentProvider.createCheckoutSession", () => {
  it("returns a hosted checkout URL carrying the payment id and amount", async () => {
    const session = await provider.createCheckoutSession({
      paymentId: "pay_1",
      amountMinor: 500,
      currency: "USD",
      description: "Standard private listing",
      successUrl: "http://localhost:3200/payment/success",
      cancelUrl: "http://localhost:3200/payment/cancelled",
      metadata: { vehicleId: "veh_1" },
    });

    expect(session.providerPaymentId).toMatch(/^mock_pi_/);
    const url = new URL(session.checkoutUrl);
    expect(url.pathname).toBe("/payment/mock-checkout");
    expect(url.searchParams.get("payment_id")).toBe("pay_1");
    expect(url.searchParams.get("amount_minor")).toBe("500");
    expect(JSON.parse(url.searchParams.get("metadata")!)).toEqual({ vehicleId: "veh_1" });
  });
});

describe("MockPaymentProvider.verifyWebhook", () => {
  const event = {
    eventId: "evt_1",
    paymentId: "pay_1",
    providerPaymentId: "mock_pi_1",
    providerSessionId: "mock_cs_1",
    status: "succeeded" as const,
    amountMinor: 500,
    currency: "USD" as const,
    metadata: { vehicleId: "veh_1" },
  };

  it("accepts a correctly signed payload and returns the event", async () => {
    const { rawBody, signature } = buildSignedWebhook(event);
    const verified = await provider.verifyWebhook({ rawBody, signature });
    expect(verified).toMatchObject({
      eventId: "evt_1",
      paymentId: "pay_1",
      status: "succeeded",
      amountMinor: 500,
      currency: "USD",
    });
  });

  it("rejects a tampered body", async () => {
    const { rawBody, signature } = buildSignedWebhook(event);
    const tampered = rawBody.replace('"amountMinor":500', '"amountMinor":1');
    await expect(
      provider.verifyWebhook({ rawBody: tampered, signature }),
    ).rejects.toBeInstanceOf(WebhookVerificationError);
  });

  it("rejects a missing signature", async () => {
    const { rawBody } = buildSignedWebhook(event);
    await expect(
      provider.verifyWebhook({ rawBody, signature: null }),
    ).rejects.toBeInstanceOf(WebhookVerificationError);
  });

  it("rejects a signature made with the wrong secret", async () => {
    const rawBody = JSON.stringify(event);
    const badSignature = signPayload(rawBody, "not_the_secret");
    await expect(
      provider.verifyWebhook({ rawBody, signature: badSignature }),
    ).rejects.toBeInstanceOf(WebhookVerificationError);
  });
});
