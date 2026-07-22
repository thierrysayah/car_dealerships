import Link from "next/link";
import { getActiveDealerMembership } from "@/features/dealers/membership";
import { listDealerVehicles } from "@/repositories/dealer-inventory";
import { ListingStatusBadge } from "@/components/ui/badges";
import { PriceDisplay } from "@/components/ui/price-display";

export const metadata = { title: "Inventory" };

export default async function DealerInventoryPage() {
  const membership = await getActiveDealerMembership();
  if (!membership) return null;
  const vehicles = await listDealerVehicles(membership.dealerId);

  if (vehicles.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 text-center">
        <p className="text-sm text-steel">No vehicles in your inventory yet.</p>
        <Link
          href="/dashboard/dealer/inventory/new"
          className="mt-4 inline-block rounded-tag bg-amber px-5 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
        >
          + Add vehicle
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {vehicles.map((v) => {
        const title = [v.year, v.make, v.model].filter(Boolean).join(" ") || "Untitled";
        return (
          <li
            key={v.id}
            className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-surface p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                <ListingStatusBadge status={v.status} />
              </div>
              <p className="mt-0.5 font-data text-xs text-steel">
                {v.listingReference}
                {v.branchName ? ` · ${v.branchName}` : ""}
                {v.city ? ` · ${v.city}` : ""}
                {` · ${v.imageCount} photo${v.imageCount === 1 ? "" : "s"}`}
              </p>
            </div>

            {v.priceMinor != null && (
              <PriceDisplay amountMinor={v.priceMinor} currency={v.currency} />
            )}

            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/dealer/inventory/${v.id}`}
                className="rounded-tag bg-petrol px-3.5 py-2 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
              >
                Manage
              </Link>
              {v.status === "active" && (
                <Link
                  href={`/cars/${v.listingReference}-${v.slug}`}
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
