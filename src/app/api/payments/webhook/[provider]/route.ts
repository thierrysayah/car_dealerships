import { NextResponse } from "next/server";
import { getPaymentProvider, WebhookVerificationError } from "@/lib/payments";
import { processPaymentEvent } from "@/services/payment-processing";

/*
  Payment webhook (spec §13). Reads the RAW body for signature verification, then
  delegates to the provider adapter + idempotent processor. Never trusts the body
  without a valid signature; never processes the same success twice.
*/

export async function POST(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;
  const rawBody = await request.text();
  const signature = request.headers.get("x-webhook-signature");

  try {
    const paymentProvider = getPaymentProvider();
    if (paymentProvider.name !== provider) {
      return NextResponse.json({ error: "Unknown provider." }, { status: 404 });
    }
    const event = await paymentProvider.verifyWebhook({ rawBody, signature });
    const outcome = await processPaymentEvent(event);
    return NextResponse.json({ ok: true, outcome });
  } catch (e) {
    if (e instanceof WebhookVerificationError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    console.error("[webhook] processing failed", e);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
