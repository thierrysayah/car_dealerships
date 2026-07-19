import type { Metadata } from "next";
import Link from "next/link";
import { Camera, CreditCard, FileText, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { listActivePackages } from "@/repositories/packages";
import { formatMoney, money } from "@/lib/money";

export const metadata: Metadata = {
  title: "Sell my car",
  description: "List your used car for sale in Lebanon. Reach buyers directly by WhatsApp.",
};

const STEPS = [
  { icon: FileText, title: "Add the details", body: "Make, model, year, price and specs in a short form." },
  { icon: Camera, title: "Upload photos", body: "Add up to 20 photos and pick your main one." },
  { icon: CreditCard, title: "Pay the listing fee", body: "Secure checkout. Your listing then goes to review." },
  { icon: ShieldCheck, title: "Go live", body: "Once approved, buyers contact you directly." },
];

export default async function SellMyCarPage() {
  const [pkg] = await listActivePackages("private");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader
        eyebrow="Sell privately"
        title="Sell your car to real buyers"
        intro="List a single car, reach buyers across Lebanon, and handle enquiries yourself on WhatsApp or by phone."
      />

      {pkg && (
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card border border-line bg-surface p-5">
          <div>
            <p className="eyebrow">{pkg.name}</p>
            <span className="font-data text-3xl font-semibold text-amber-ink">
              {formatMoney(money(pkg.priceMinor, pkg.currency))}
            </span>
          </div>
          <p className="font-data text-sm text-steel">
            {pkg.durationDays} days · up to {pkg.imageLimit} photos
          </p>
        </div>
      )}

      <ol className="grid gap-4 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-card border border-line bg-surface p-4">
            <s.icon className="h-6 w-6 shrink-0 text-petrol" aria-hidden />
            <div>
              <p className="font-data text-xs text-steel">Step {i + 1}</p>
              <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
              <p className="text-sm text-steel">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/register?next=/dashboard/seller/listings/new"
          className="rounded-tag bg-amber px-5 py-3 font-data text-sm font-semibold text-ink hover:brightness-95"
        >
          Create an account to start
        </Link>
        <Link
          href="/login?next=/dashboard/seller/listings/new"
          className="font-data text-sm font-medium text-petrol hover:underline"
        >
          Already registered? Sign in
        </Link>
      </div>
    </div>
  );
}
