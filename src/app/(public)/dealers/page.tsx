import type { Metadata } from "next";
import { Suspense } from "react";
import { listDealers } from "@/repositories/dealers";
import { DealerCard } from "@/components/dealers/dealer-card";
import { SearchBar } from "@/components/marketplace/search-bar";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Car dealers in Lebanon",
  description: "Verified used-car dealerships across Lebanon and their current inventory.",
};

export default async function DealersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const dealers = await listDealers(q);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-5">
        <p className="eyebrow">Storefronts</p>
        <h1 className="font-display text-3xl font-bold text-ink">Dealers in Lebanon</h1>
      </div>

      <Suspense fallback={<div className="h-[46px] rounded-tag bg-line/60" />}>
        <SearchBar className="mb-5 max-w-2xl" />
      </Suspense>

      <p className="mb-4 text-sm text-steel">
        {q ? (
          <>
            {dealers.length} {dealers.length === 1 ? "dealership" : "dealerships"} matching
            {" "}
            <span className="font-medium text-ink">“{q}”</span>
          </>
        ) : (
          <>
            {dealers.length} verified {dealers.length === 1 ? "dealership" : "dealerships"}
          </>
        )}
      </p>

      {dealers.length === 0 ? (
        <EmptyState
          title={q ? "No dealerships found" : "No dealers yet"}
          description={
            q
              ? "Try a different name or city."
              : "Verified dealerships will appear here as they join."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {dealers.map((d) => (
            <DealerCard key={d.id} dealer={d} />
          ))}
        </div>
      )}
    </div>
  );
}
