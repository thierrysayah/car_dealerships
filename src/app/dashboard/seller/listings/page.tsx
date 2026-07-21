import Link from "next/link";
import { getCurrentProfile } from "@/lib/permissions";
import { listOwnListings, EDITABLE_STATUSES } from "@/repositories/seller-listings";
import { ListingStatusBadge } from "@/components/ui/badges";
import { PriceDisplay } from "@/components/ui/price-display";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Your listings" };

export default async function SellerListingsPage() {
  const user = await getCurrentProfile();
  const listings = user ? await listOwnListings(user.profileId) : [];

  if (listings.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 text-center">
        <p className="text-sm text-steel">You have no listings yet.</p>
        <Link
          href="/dashboard/seller/listings/new"
          className="mt-4 inline-block rounded-tag bg-amber px-5 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
        >
          + List a car
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {listings.map((l) => {
        const title = [l.year, l.make, l.model].filter(Boolean).join(" ") || "Untitled draft";
        const editable = EDITABLE_STATUSES.includes(l.status);
        return (
          <li
            key={l.id}
            className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-surface p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                <ListingStatusBadge status={l.status} />
              </div>
              <p className="mt-0.5 font-data text-xs text-steel">
                {l.listingReference}
                {l.city ? ` · ${l.city}` : ""}
                {l.expiresAt ? ` · expires ${formatDate(l.expiresAt)}` : ""}
                {` · ${l.imageCount} photo${l.imageCount === 1 ? "" : "s"}`}
              </p>
            </div>

            {l.priceMinor != null && (
              <PriceDisplay amountMinor={l.priceMinor} currency={l.currency} />
            )}

            <div className="flex items-center gap-2">
              {editable && (
                <Link
                  href={`/dashboard/seller/listings/${l.id}`}
                  className="rounded-tag bg-petrol px-3.5 py-2 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
                >
                  {l.status === "changes_requested" ? "Make changes" : "Continue"}
                </Link>
              )}
              {l.status === "active" && (
                <Link
                  href={`/cars/${l.listingReference}-${l.slug}`}
                  className="rounded-tag border border-line px-3.5 py-2 font-data text-sm font-medium text-ink transition-colors hover:border-petrol"
                >
                  View
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
