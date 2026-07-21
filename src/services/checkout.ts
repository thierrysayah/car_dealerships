import { env } from "@/lib/config/env";
import { requireUser } from "@/lib/permissions";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase/server";
import { listActivePackages } from "@/repositories/packages";
import { getPaymentProvider } from "@/lib/payments";

/*
  Create a checkout session for a private listing (spec §13). The price is loaded
  from the database package server-side — never taken from the browser. Ownership
  and listing state are verified as the signed-in user; the payment record and
  status change are written with the service role.
*/

const PAYABLE_STATUSES = ["draft", "pending_payment", "changes_requested", "expired"];

export async function createListingCheckout(
  vehicleId: string,
): Promise<{ checkoutUrl: string }> {
  const user = await requireUser();

  const supabase = await createServerSupabase();
  const service = createServiceSupabase();
  if (!supabase || !service) throw new Error("Payments are not configured.");

  // Ownership + state check as the user (RLS enforced).
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, seller_type, status, make_id, model_id, year, price_minor, city")
    .eq("id", vehicleId)
    .eq("seller_profile_id", user.profileId)
    .maybeSingle();

  if (!vehicle) throw new Error("Listing not found.");
  if (vehicle.seller_type !== "private")
    throw new Error("Only private listings require payment.");
  if (
    !vehicle.make_id ||
    !vehicle.model_id ||
    !vehicle.year ||
    vehicle.price_minor == null ||
    !vehicle.city
  ) {
    throw new Error("Complete the listing details before paying.");
  }
  if (!PAYABLE_STATUSES.includes(vehicle.status)) {
    throw new Error("This listing can't be paid for in its current state.");
  }

  // Server loads the package — the amount is authoritative here, not the browser.
  const [pkg] = await listActivePackages("private");
  if (!pkg) throw new Error("No listing package is available.");

  const provider = getPaymentProvider();

  const { data: payment, error: payErr } = await service
    .from("payments")
    .insert({
      profile_id: user.profileId,
      vehicle_id: vehicle.id,
      listing_package_id: pkg.id,
      provider: env.PAYMENT_PROVIDER,
      type: "private_listing",
      amount_minor: pkg.priceMinor,
      currency: pkg.currency,
      status: "created",
    })
    .select("id")
    .single();
  if (payErr || !payment) throw new Error("Could not start payment.");

  const base = env.NEXT_PUBLIC_APP_URL;
  const session = await provider.createCheckoutSession({
    paymentId: payment.id,
    amountMinor: pkg.priceMinor,
    currency: pkg.currency,
    description: pkg.name,
    successUrl: `${base}/payment/success?ref=${payment.id}`,
    cancelUrl: `${base}/payment/cancelled?ref=${payment.id}`,
    metadata: { vehicleId: vehicle.id, profileId: user.profileId, packageId: pkg.id },
  });

  await service
    .from("payments")
    .update({
      provider_payment_id: session.providerPaymentId,
      provider_session_id: session.providerSessionId,
      status: "pending",
    })
    .eq("id", payment.id);

  // Move the listing to awaiting-payment.
  await service
    .from("vehicles")
    .update({ status: "pending_payment", payment_status: "pending" })
    .eq("id", vehicle.id);

  return { checkoutUrl: session.checkoutUrl };
}
