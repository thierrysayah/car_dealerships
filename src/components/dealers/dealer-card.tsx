import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";
import type { Dealer } from "@/types/models";
import { VerifiedBadge } from "@/components/ui/badges";
import { dealerHref } from "@/lib/routes";

export function DealerCard({ dealer }: { dealer: Dealer }) {
  const verified = dealer.verificationStatus === "verified";
  const initials = dealer.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <Link
      href={dealerHref(dealer.slug)}
      className="group flex items-center gap-4 rounded-card border border-line bg-surface p-4 transition-shadow hover:shadow-[0_2px_0_0_var(--color-petrol)] focus-visible:shadow-[0_2px_0_0_var(--color-petrol)]"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-tag bg-petrol font-display text-lg font-semibold text-paper">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-display text-lg font-semibold text-ink">
            {dealer.name}
          </h3>
          {verified && <VerifiedBadge />}
        </div>
        <p className="mt-0.5 flex items-center gap-3 text-sm text-steel">
          {dealer.city && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {dealer.city}
            </span>
          )}
          <span className="font-data text-xs">
            {dealer.activeListingCount} active
          </span>
        </p>
      </div>
      <ArrowUpRight
        className="h-5 w-5 shrink-0 text-steel-soft transition-colors group-hover:text-petrol"
        aria-hidden
      />
    </Link>
  );
}
