"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Trash2 } from "lucide-react";
import type { VehicleStatus } from "@/types/enums";
import { markDealerVehicleSold, removeDealerVehicle } from "./inventory-actions";

/*
  Per-row dealer actions on the inventory list. Sold / remove both hit
  ownership-checked server actions; remove is soft-delete.
*/

const REMOVABLE_STATUSES: VehicleStatus[] = [
  "draft",
  "pending_review",
  "changes_requested",
  "active",
  "reserved",
  "expired",
  "rejected",
  "suspended",
];
const SOLD_STATUSES: VehicleStatus[] = ["active", "reserved"];

export function InventoryRowActions({
  dealerId,
  vehicleId,
  status,
  listingReference,
  slug,
}: {
  dealerId: string;
  vehicleId: string;
  status: VehicleStatus;
  listingReference: string;
  slug: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const canSell = SOLD_STATUSES.includes(status);
  const canRemove = REMOVABLE_STATUSES.includes(status);

  function onSold() {
    if (!confirm("Mark this listing as sold? It will be removed from public search.")) return;
    startTransition(async () => {
      const r = await markDealerVehicleSold(dealerId, vehicleId);
      if (!r.ok) setError(r.error ?? "Could not update.");
      else router.refresh();
    });
  }

  function onRemove() {
    if (!confirm("Remove this listing? This can't be undone from here.")) return;
    startTransition(async () => {
      const r = await removeDealerVehicle(dealerId, vehicleId);
      if (!r.ok) setError(r.error ?? "Could not remove.");
      else router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Link
        href={`/dashboard/dealer/inventory/${vehicleId}`}
        className="rounded-tag bg-petrol px-3.5 py-2 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
      >
        Manage
      </Link>
      {status === "active" && (
        <Link
          href={`/cars/${listingReference}-${slug}`}
          className="rounded-tag border border-line px-3.5 py-2 font-data text-sm font-medium text-ink transition-colors hover:border-petrol"
        >
          View
        </Link>
      )}
      {canSell && (
        <button
          type="button"
          onClick={onSold}
          disabled={pending}
          className="inline-flex items-center gap-1 rounded-tag border border-line px-3 py-2 font-data text-sm font-medium text-ink-soft transition-colors hover:border-petrol disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Mark sold
        </button>
      )}
      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={pending}
          aria-label="Remove listing"
          className="inline-flex items-center gap-1 rounded-tag border border-line p-2 text-ink-soft transition-colors hover:border-danger hover:text-danger disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      )}
      {error && (
        <span className="w-full text-right text-xs text-danger" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
