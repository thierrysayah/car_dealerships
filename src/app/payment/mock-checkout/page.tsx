import { notFound } from "next/navigation";
import { formatMoney, money } from "@/lib/money";
import { CURRENCIES, type Currency } from "@/types/enums";
import { MockCheckoutButtons } from "@/components/payments/mock-checkout-buttons";
import type { MockCheckoutInput } from "@/features/payments/mock-actions";

export const metadata = { title: "Test checkout", robots: { index: false } };

export default async function MockCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const amountMinor = Number(sp.amount_minor);
  const currency = (CURRENCIES as readonly string[]).includes(sp.currency ?? "")
    ? (sp.currency as Currency)
    : "USD";

  if (!sp.payment_id || !sp.provider_payment_id || Number.isNaN(amountMinor)) {
    notFound();
  }

  let metadata: Record<string, string> = {};
  try {
    metadata = sp.metadata ? JSON.parse(sp.metadata) : {};
  } catch {
    metadata = {};
  }

  const input: MockCheckoutInput = {
    paymentId: sp.payment_id!,
    providerPaymentId: sp.provider_payment_id!,
    providerSessionId: sp.provider_session_id ?? "",
    amountMinor,
    currency,
    metadata,
    successUrl: sp.success_url ?? "/dashboard/seller/listings",
    cancelUrl: sp.cancel_url ?? "/dashboard/seller/listings",
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-card border border-line bg-surface p-6">
        <p className="eyebrow">Test checkout · mock provider</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink">
          {sp.description ?? "Listing payment"}
        </h1>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-data text-4xl font-semibold text-amber-ink">
            {formatMoney(money(amountMinor, currency))}
          </span>
          <span className="font-data text-xs uppercase tracking-wider text-steel">
            {currency}
          </span>
        </div>
        <p className="mt-3 text-sm text-steel">
          This is a development checkout — no real payment is taken. Choose an outcome
          to simulate the provider webhook.
        </p>
        <MockCheckoutButtons input={input} />
      </div>
    </div>
  );
}
