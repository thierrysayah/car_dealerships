import Link from "next/link";
import { Search } from "lucide-react";
import { getActiveDealerMembership } from "@/features/dealers/membership";
import { listDealerVehicles } from "@/repositories/dealer-inventory";
import { ListingStatusBadge } from "@/components/ui/badges";
import { PriceDisplay } from "@/components/ui/price-display";
import { InventoryRowActions } from "@/features/dealers/inventory-row-actions";

export const metadata = { title: "Inventory" };

function match(needle: string, ...hay: (string | number | null | undefined)[]) {
  const q = needle.toLowerCase();
  return hay.some((h) => h != null && String(h).toLowerCase().includes(q));
}

export default async function DealerInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const membership = await getActiveDealerMembership();
  if (!membership) return null;

  const all = await listDealerVehicles(membership.dealerId);
  const query = q.trim();
  const vehicles = query
    ? all.filter((v) =>
        match(query, v.make, v.model, v.trim, v.year, v.listingReference, v.city, v.branchName),
      )
    : all;

  return (
    <div className="space-y-4">
      {/* Search */}
      <form action="" method="get" className="max-w-lg">
        <div className="flex items-center gap-2 rounded-tag border border-line bg-surface px-3 focus-within:border-petrol">
          <Search className="h-4 w-4 shrink-0 text-steel" aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search your inventory…"
            aria-label="Search your inventory"
            className="w-full bg-transparent py-2.5 text-sm text-ink outline-none placeholder:text-steel-soft"
          />
          <button
            type="submit"
            className="rounded-tag bg-petrol px-3 py-1.5 font-data text-xs font-semibold text-paper hover:bg-petrol-ink"
          >
            Search
          </button>
        </div>
      </form>

      {all.length > 0 && (
        <p className="text-sm text-steel">
          {query ? (
            <>
              {vehicles.length} of {all.length} vehicles matching{" "}
              <span className="font-medium text-ink">“{query}”</span>{" "}
              <Link href="/dashboard/dealer/inventory" className="text-petrol hover:underline">
                clear
              </Link>
            </>
          ) : (
            <>{all.length} vehicles in your inventory</>
          )}
        </p>
      )}

      {vehicles.length === 0 ? (
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <p className="text-sm text-steel">
            {query ? "No vehicles match that search." : "No vehicles in your inventory yet."}
          </p>
          {!query && (
            <Link
              href="/dashboard/dealer/inventory/new"
              className="mt-4 inline-block rounded-tag bg-amber px-5 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
            >
              + Add vehicle
            </Link>
          )}
        </div>
      ) : (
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

                <InventoryRowActions
                  dealerId={membership.dealerId}
                  vehicleId={v.id}
                  status={v.status}
                  listingReference={v.listingReference}
                  slug={v.slug}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
