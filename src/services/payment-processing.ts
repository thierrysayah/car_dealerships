import { createServiceSupabase } from "@/lib/supabase/server";
import type { VerifiedPaymentEvent } from "@/lib/payments";

/*
  Webhook-driven payment processing (spec §13). Runs with the service role (no user
  session). Idempotent: a re-delivered success event is a no-op. This is the ONLY
  place a paid private listing advances to moderation — never a success redirect.
*/

export type ProcessOutcome = "processed" | "already_processed" | "ignored";

// Private listings normally require moderation (spec §12, §40). This could be
// driven by platform_settings later; the default here matches the spec.
const PRIVATE_LISTING_REQUIRES_MODERATION = true;

export async function processPaymentEvent(
  event: VerifiedPaymentEvent,
): Promise<ProcessOutcome> {
  const service = createServiceSupabase();
  if (!service) throw new Error("Service role is not configured.");

  const { data: payment } = await service
    .from("payments")
    .select("id, vehicle_id, amount_minor, status")
    .eq("id", event.paymentId)
    .maybeSingle();

  if (!payment) throw new Error(`Unknown payment: ${event.paymentId}`);

  // Idempotency: already finalised → do nothing.
  if (["succeeded", "refunded", "partially_refunded"].includes(payment.status)) {
    return "already_processed";
  }

  // Amount tampering guard.
  if (Number(payment.amount_minor) !== event.amountMinor) {
    throw new Error("Payment amount mismatch.");
  }

  if (event.status === "succeeded") {
    await service
      .from("payments")
      .update({
        status: "succeeded",
        paid_at: new Date().toISOString(),
        provider_payment_id: event.providerPaymentId,
      })
      .eq("id", payment.id);

    if (payment.vehicle_id) {
      const nextVehicle = PRIVATE_LISTING_REQUIRES_MODERATION
        ? { payment_status: "paid", status: "pending_review", moderation_status: "pending" }
        : {
            payment_status: "paid",
            status: "active",
            moderation_status: "not_required",
            publication_source: "moderation_approval",
            published_at: new Date().toISOString(),
          };
      await service.from("vehicles").update(nextVehicle).eq("id", payment.vehicle_id);
    }
    return "processed";
  }

  if (event.status === "failed") {
    await service
      .from("payments")
      .update({ status: "failed", failed_at: new Date().toISOString() })
      .eq("id", payment.id);
    if (payment.vehicle_id) {
      await service
        .from("vehicles")
        .update({ payment_status: "failed" })
        .eq("id", payment.vehicle_id);
    }
    return "processed";
  }

  if (event.status === "cancelled") {
    await service.from("payments").update({ status: "cancelled" }).eq("id", payment.id);
    if (payment.vehicle_id) {
      await service
        .from("vehicles")
        .update({ status: "draft", payment_status: "unpaid" })
        .eq("id", payment.vehicle_id);
    }
    return "processed";
  }

  return "ignored";
}
