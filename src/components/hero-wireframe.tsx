"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CarWireframe } from "./car-wireframe";

/*
  Hero blueprint that slowly crossfades through a pool of car wireframes. Falls
  back to a single static image when the pool has one entry or the user prefers
  reduced motion. Hidden below md so the headline keeps full width on mobile.
*/

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

export function HeroWireframe({
  images,
  intervalMs = 6500,
}: {
  images: string[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (images.length < 2 || reduce) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      intervalMs,
    );
    return () => clearInterval(t);
  }, [images.length, intervalMs, reduce]);

  if (images.length === 0) return null;

  // Feather the left (and top/bottom) edges so the wireframe dissolves into the
  // navy instead of showing a hard image-rectangle seam.
  const fade =
    "linear-gradient(to right, transparent 0%, #000 42%), linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)";

  return (
    <div
      className="pointer-events-none absolute -right-16 top-1/2 hidden h-[130%] w-[64%] max-w-3xl -translate-y-1/2 md:block"
      aria-hidden
      style={{
        WebkitMaskImage: fade,
        WebkitMaskComposite: "source-in",
        maskImage: fade,
        maskComposite: "intersect",
      }}
    >
      {images.map((src, i) => (
        <CarWireframe
          key={src}
          src={src}
          className={cn(
            "absolute inset-0 h-full w-full object-contain transition-opacity duration-1000 ease-in-out",
            i === index ? "opacity-40" : "opacity-0",
          )}
        />
      ))}
    </div>
  );
}
