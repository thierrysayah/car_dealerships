import { SearchX, TriangleAlert } from "lucide-react";
import Link from "next/link";

/* Empty and error states give direction, not mood (design skill: copy is material). */

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
      <SearchX className="h-8 w-8 text-steel-soft" aria-hidden />
      <h3 className="mt-4 font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-steel">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-flex items-center rounded-tag bg-petrol px-4 py-2 font-data text-sm font-medium text-paper transition-colors hover:bg-petrol-ink"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-danger/30 bg-danger-tint/40 px-6 py-16 text-center">
      <TriangleAlert className="h-8 w-8 text-danger" aria-hidden />
      <h3 className="mt-4 font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>
    </div>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="aspect-[4/3] w-full animate-pulse bg-line" />
      <div className="space-y-3 p-3.5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-line" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-line" />
        <div className="h-3 w-full animate-pulse rounded bg-line" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-line" />
      </div>
    </div>
  );
}
