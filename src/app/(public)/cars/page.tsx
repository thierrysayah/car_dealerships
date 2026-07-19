import { Suspense } from "react";
import type { Metadata } from "next";
import { searchVehicles } from "@/repositories/vehicles";
import { parseFilters, parsePage, parseSort } from "@/services/marketplace";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { FilterPanel } from "@/components/marketplace/filter-panel";
import { MobileFilterDrawer } from "@/components/marketplace/mobile-filter-drawer";
import { SortSelect } from "@/components/marketplace/sort-select";
import { Pagination } from "@/components/marketplace/pagination";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Browse used cars",
  description:
    "Filter used cars in Lebanon by make, price, mileage, body type and city. Verified dealer and private listings.",
};

type SP = Record<string, string | string[] | undefined>;

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const sort = parseSort(sp);
  const page = parsePage(sp);

  const result = await searchVehicles(filters, sort, page, 12);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <p className="eyebrow">Marketplace</p>
        <h1 className="font-display text-3xl font-bold text-ink">Used cars in Lebanon</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-card border border-line bg-surface p-5">
            <Suspense fallback={<div className="h-96" />}>
              <FilterPanel />
            </Suspense>
          </div>
        </aside>

        <div>
          {/* Toolbar */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Suspense fallback={null}>
                <MobileFilterDrawer />
              </Suspense>
              <p className="font-data text-sm text-steel">
                {result.total} {result.total === 1 ? "car" : "cars"}
              </p>
            </div>
            <Suspense fallback={null}>
              <SortSelect />
            </Suspense>
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              title="No cars match these filters"
              description="Try widening your price or year range, or clearing a filter."
              action={{ label: "Clear filters", href: "/cars" }}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((v, i) => (
                  <VehicleCard key={v.id} vehicle={v} priority={i < 3} />
                ))}
              </div>
              <Pagination
                page={result.page}
                pageCount={result.pageCount}
                searchParams={sp}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
