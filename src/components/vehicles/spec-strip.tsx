import type { Vehicle } from "@/types/models";
import { formatMileage, label } from "@/lib/format";
import { cn } from "@/lib/utils";

/*
  The spec strip: hard vehicle data as a compact tabular row, like a registration
  tag. Dot-separated, mono, so it scans fast and aligns across cards.
*/

export function SpecStrip({
  vehicle,
  className,
}: {
  vehicle: Vehicle;
  className?: string;
}) {
  const parts = [
    vehicle.mileage != null ? formatMileage(vehicle.mileage, vehicle.mileageUnit) : null,
    vehicle.transmission ? label(vehicle.transmission) : null,
    vehicle.fuelType ? label(vehicle.fuelType) : null,
    vehicle.drivetrain ? label(vehicle.drivetrain) : null,
  ].filter(Boolean) as string[];

  return (
    <p
      className={cn(
        "font-data text-[13px] leading-relaxed text-ink-soft",
        className,
      )}
    >
      {parts.map((p, i) => (
        <span key={p}>
          {p}
          {i < parts.length - 1 && <span className="mx-1.5 text-steel-soft">·</span>}
        </span>
      ))}
    </p>
  );
}
