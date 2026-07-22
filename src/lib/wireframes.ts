/*
  Blueprint car wireframes. Source images are black line-art on a white (or
  transparent) background; <CarWireframe> recolors them to blue-on-navy at render
  time. To add a car: drop a consistent line-art file in public/wireframes/ and
  add its path to HERO_WIREFRAMES below — that's it.
*/

export const HERO_WIREFRAMES: string[] = [
  "/wireframes/mercedes-sls.png",
  "/wireframes/laferrari.png",
  "/wireframes/rs3.png",
  "/wireframes/sclass.png",
  "/wireframes/prado.png",
  "/wireframes/explorer.png",
];

/**
 * Shared recolor: invert (black lines -> white lines on black), tint the lines
 * blue, then drop the black over the navy via `mix-blend-mode: screen`.
 */
export const WIREFRAME_FILTER =
  "invert(1) sepia(1) saturate(6) hue-rotate(178deg) brightness(0.95)";

/** Deterministic pick from the pool (stable per key, e.g. a dealer slug). */
export function pickWireframe(key: string, pool: string[] = HERO_WIREFRAMES): string {
  if (pool.length === 0) return "";
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return pool[Math.abs(hash) % pool.length];
}
