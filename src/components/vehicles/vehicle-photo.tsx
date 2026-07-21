import Image from "next/image";
import type { Vehicle } from "@/types/models";
import { cn } from "@/lib/utils";

/*
  Vehicle photo. Renders the real (Cloudinary) image when present; otherwise a
  self-contained SVG spec-tag placeholder so the marketplace reads correctly
  before images exist. The placeholder deliberately echoes the design language:
  a numbered registration tag over a petrol field, not a generic grey box.
*/

const FIELD = ["#0b3b63", "#07518a"];

function PlaceholderPanel({ vehicle, className }: { vehicle: Vehicle; className?: string }) {
  const tag = vehicle.listingReference;
  return (
    <div
      className={cn("relative overflow-hidden bg-navy-800", className)}
      aria-hidden
      style={{
        backgroundImage: `linear-gradient(135deg, ${FIELD[0]} 0%, ${FIELD[1]} 100%)`,
      }}
    >
      {/* faint grid, like an instrument face */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.12]" aria-hidden>
        <defs>
          <pattern id={`g-${vehicle.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M22 0H0V22" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#g-${vehicle.id})`} />
      </svg>
      {/* car silhouette */}
      <svg
        viewBox="0 0 640 220"
        className="absolute bottom-4 left-1/2 w-[78%] -translate-x-1/2 text-white/85"
        fill="currentColor"
        aria-hidden
      >
        <path d="M32 150c0-8 6-14 14-14h18l40-52c8-10 20-16 33-16h180c14 0 27 7 35 18l30 42 78 14c22 4 38 23 38 45v10c0 6-5 11-11 11h-40a34 34 0 0 1-68 0H221a34 34 0 0 1-68 0h-25c-8 0-14-6-14-14v-12H46c-8 0-14-6-14-14v-4Zm120-16h96l-30-46c-4-6-10-9-17-9h-49v55Zm120 0h120l-24-34c-5-7-13-11-21-11h-75v45Z" />
      </svg>
      <div className="absolute left-3 top-3 rounded-tag bg-ink/85 px-2 py-1 font-data text-[11px] font-medium tracking-wide text-paper">
        {tag}
      </div>
    </div>
  );
}

export function VehiclePhoto({
  vehicle,
  className,
  priority,
  sizes,
}: {
  vehicle: Vehicle;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const primary =
    vehicle.images.find((i) => i.isPrimary) ?? vehicle.images[0] ?? null;

  if (!primary) return <PlaceholderPanel vehicle={vehicle} className={className} />;

  return (
    <div className={cn("relative overflow-hidden bg-line", className)}>
      <Image
        src={primary.imageUrl}
        alt={primary.altText ?? `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        fill
        sizes={sizes ?? "(max-width: 768px) 100vw, 33vw"}
        className="object-cover"
        priority={priority}
      />
    </div>
  );
}
