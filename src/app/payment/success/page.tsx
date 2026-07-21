import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata = { title: "Payment received", robots: { index: false } };

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-petrol" aria-hidden />
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Payment received</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-steel">
        Thanks — your listing has been submitted for review. We&apos;ll email you when
        it&apos;s approved and live. You can track its status any time from your
        dashboard.
      </p>
      <Link
        href="/dashboard/seller/listings"
        className="mt-6 inline-block rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
      >
        Go to my listings
      </Link>
    </div>
  );
}
