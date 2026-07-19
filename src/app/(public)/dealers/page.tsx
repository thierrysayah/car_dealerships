import type { Metadata } from "next";
import { listDealers } from "@/repositories/dealers";
import { DealerCard } from "@/components/dealers/dealer-card";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Car dealers in Lebanon",
  description: "Verified used-car dealerships across Lebanon and their current inventory.",
};

export default async function DealersPage() {
  const dealers = await listDealers();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <p className="eyebrow">Storefronts</p>
        <h1 className="font-display text-3xl font-bold text-ink">Dealers in Lebanon</h1>
        <p className="mt-1 text-sm text-steel">
          {dealers.length} verified {dealers.length === 1 ? "dealership" : "dealerships"}
        </p>
      </div>

      {dealers.length === 0 ? (
        <EmptyState
          title="No dealers yet"
          description="Verified dealerships will appear here as they join."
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
