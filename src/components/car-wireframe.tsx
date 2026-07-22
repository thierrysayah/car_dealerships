import { WIREFRAME_FILTER } from "@/lib/wireframes";
import { cn } from "@/lib/utils";

/*
  Renders a blueprint car wireframe with the shared recolor pipeline, so every
  wireframe across the site (hero, dealer headers, empty states) looks identical.
  Meant to sit over a navy surface. Purely decorative — always aria-hidden.
*/

export function CarWireframe({
  src,
  className,
  style,
}: {
  src: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (!src) return null;
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt=""
      aria-hidden
      className={cn("pointer-events-none select-none mix-blend-screen", className)}
      style={{ filter: WIREFRAME_FILTER, ...style }}
    />
  );
}
