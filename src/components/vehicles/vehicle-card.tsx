import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Vehicle } from "@/types/models";
import { PriceDisplay } from "@/components/ui/price-display";
import { SellerTypeBadge, VerifiedBadge } from "@/components/ui/badges";
import { VehiclePhoto } from "./vehicle-photo";
import { SpecStrip } from "./spec-strip";
import { vehicleHref } from "@/lib/routes";

/*
  Signature component — the vehicle card as a registration tag. Photo panel with
  trust badges, a mono spec strip, and the amber tabular price. Everything else on
  the page stays quiet so this reads clearly.
*/

export function VehicleCard({
  vehicle,
  priority,
}: {
  vehicle: Vehicle;
  priority?: boolean;
}) {
  return (
    <Link
      href={vehicleHref(vehicle)}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-[0_2px_0_0_var(--color-petrol)] focus-visible:shadow-[0_2px_0_0_var(--color-petrol)]"
    >
      <div className="relative">
        <VehiclePhoto
          vehicle={vehicle}
          className="aspect-[4/3] w-full"
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {vehicle.seller.verified ? (
            <VerifiedBadge />
          ) : (
            <SellerTypeBadge sellerType={vehicle.sellerType} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-data text-xs text-steel">{vehicle.year}</span>
          <span className="font-data text-[11px] text-steel-soft">
            {vehicle.listingReference}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold leading-tight text-ink">
          {vehicle.make} {vehicle.model}
          {vehicle.trim && (
            <span className="font-body text-sm font-normal text-steel">
              {" "}
              {vehicle.trim}
            </span>
          )}
        </h3>

        <SpecStrip vehicle={vehicle} />

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <PriceDisplay
            amountMinor={vehicle.priceMinor}
            currency={vehicle.currency}
            negotiable={vehicle.negotiable}
          />
        </div>

        {vehicle.city && (
          <p className="flex items-center gap-1 text-xs text-steel">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {vehicle.city}
          </p>
        )}
      </div>
    </Link>
  );
}
