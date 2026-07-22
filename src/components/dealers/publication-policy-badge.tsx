import type { PublicationPolicy } from "@/types/enums";
import { cn } from "@/lib/utils";

/*
  Publication-policy badge + plain-language explanation (spec §31). Tells dealer
  staff whether their listings publish instantly or go through review.
*/

const POLICY: Record<
  PublicationPolicy,
  { label: string; explain: string; className: string }
> = {
  direct_publish: {
    label: "Publishes instantly",
    explain: "Your listings go live immediately, no review.",
    className: "bg-petrol-tint text-petrol-ink",
  },
  moderate_dealer_submissions: {
    label: "Listings reviewed",
    explain: "Your listings are reviewed by Sayarat before going live.",
    className: "bg-amber/15 text-amber-ink",
  },
  moderate_all_inventory: {
    label: "All listings reviewed",
    explain: "Every listing — including admin-created — is reviewed before going live.",
    className: "bg-amber/15 text-amber-ink",
  },
};

export function PublicationPolicyBadge({
  policy,
  className,
}: {
  policy: PublicationPolicy;
  className?: string;
}) {
  const p = POLICY[policy];
  return (
    <span
      title={p.explain}
      className={cn(
        "inline-flex items-center rounded-tag px-2.5 py-1 font-data text-xs font-medium",
        p.className,
        className,
      )}
    >
      {p.label}
    </span>
  );
}

export function publicationPolicyExplanation(policy: PublicationPolicy): string {
  return POLICY[policy].explain;
}
