import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata = { title: "Payment cancelled", robots: { index: false } };

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <XCircle className="mx-auto h-12 w-12 text-steel" aria-hidden />
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Payment cancelled</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-steel">
        No payment was taken. Your listing is saved as a draft — you can pick up where
        you left off whenever you&apos;re ready.
      </p>
      <Link
        href="/dashboard/seller/listings"
        className="mt-6 inline-block rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
      >
        Back to my listings
      </Link>
    </div>
  );
}
