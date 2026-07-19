"use client";

import { useState } from "react";
import Image from "next/image";
import type { Vehicle } from "@/types/models";
import { VehiclePhoto } from "./vehicle-photo";
import { cn } from "@/lib/utils";

export function ImageGallery({ vehicle }: { vehicle: Vehicle }) {
  const images = [...vehicle.images].sort((a, b) => a.displayOrder - b.displayOrder);
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <VehiclePhoto
        vehicle={vehicle}
        className="aspect-[16/10] w-full rounded-card"
        priority
        sizes="(max-width: 1024px) 100vw, 66vw"
      />
    );
  }

  const current = images[active];

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card bg-line">
        <Image
          src={current.imageUrl}
          alt={current.altText ?? `${vehicle.make} ${vehicle.model}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative aspect-square overflow-hidden rounded-tag border",
                i === active ? "border-petrol" : "border-line",
              )}
            >
              <Image
                src={img.thumbnailUrl ?? img.imageUrl}
                alt=""
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
