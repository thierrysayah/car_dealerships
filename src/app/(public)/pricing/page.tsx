import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { listActivePackages } from "@/repositories/packages";
import { formatMoney, money } from "@/lib/money";

export const metadata: Metadata = {
  title: "Pricing",
  description: "What it costs to list a used car on Sayarat.",
};

export default async function PricingPage() {
  const packages = await listActivePackages("private");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader
        eyebrow="Pricing"
        title="Simple listing pricing"
        intro="Private sellers pay per listing. Buyers browse for free. Dealers use a commercial plan — talk to us."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {packages.map((pkg) => (
          <div key={pkg.id} className="rounded-card border border-line bg-surface p-6">
            <p className="eyebrow">{pkg.sellerType === "private" ? "Private seller" : "Dealer"}</p>
            <h2 className="font-display text-2xl font-bold text-ink">{pkg.name}</h2>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-data text-4xl font-semibold text-amber-ink">
                {formatMoney(money(pkg.priceMinor, pkg.currency))}
              </span>
              <span className="font-data text-sm text-steel">/ listing</span>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-ink-soft">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-petrol" aria-hidden />
                Active for {pkg.durationDays} days
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-petrol" aria-hidden />
                Up to {pkg.imageLimit} photos
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-petrol" aria-hidden />
                {pkg.includesFeaturedPlacement ? "Featured placement" : "Standard placement"}
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-petrol" aria-hidden />
                WhatsApp and phone enquiries
              </li>
            </ul>
            <Link
              href="/sell-my-car"
              className="mt-6 inline-block w-full rounded-tag bg-petrol px-4 py-2.5 text-center font-data text-sm font-semibold text-paper hover:bg-petrol-ink"
            >
              List your car
            </Link>
          </div>
        ))}

        <div className="rounded-card border border-dashed border-line bg-paper p-6">
          <p className="eyebrow">Dealers</p>
          <h2 className="font-display text-2xl font-bold text-ink">Dealer plans</h2>
          <p className="mt-3 text-sm text-steel">
            A branded storefront, inventory tools, lead tracking and access to private-seller
            listings. Billing is arranged commercially.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-tag border border-petrol px-4 py-2.5 font-data text-sm font-semibold text-petrol hover:bg-petrol-tint"
          >
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  );
}
