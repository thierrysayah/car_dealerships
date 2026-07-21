import { BadgeCheck, User, Store } from "lucide-react";
import type { SellerType, VehicleStatus } from "@/types/enums";
import { cn } from "@/lib/utils";

/* Trust signals are first-class in this design — badges are precise, not decorative. */

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-tag bg-petrol-tint px-2 py-0.5 font-data text-[11px] font-medium text-petrol-ink",
        className,
      )}
    >
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
      Verified dealer
    </span>
  );
}

export function SellerTypeBadge({
  sellerType,
  className,
}: {
  sellerType: SellerType;
  className?: string;
}) {
  const isDealer = sellerType === "dealer";
  const Icon = isDealer ? Store : User;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-tag border border-line bg-surface px-2 py-0.5 font-data text-[11px] font-medium text-steel",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {isDealer ? "Dealer" : "Private seller"}
    </span>
  );
}

const STATUS_STYLES: Record<
  VehicleStatus,
  { label: string; className: string }
> = {
  draft: { label: "Draft", className: "bg-line text-ink-soft" },
  pending_payment: { label: "Awaiting payment", className: "bg-amber/15 text-amber-ink" },
  payment_processing: { label: "Payment processing", className: "bg-amber/15 text-amber-ink" },
  pending_review: { label: "Under review", className: "bg-petrol-tint text-petrol-ink" },
  changes_requested: { label: "Changes requested", className: "bg-amber/15 text-amber-ink" },
  active: { label: "Active", className: "bg-petrol-tint text-petrol-ink" },
  reserved: { label: "Reserved", className: "bg-amber/20 text-amber-ink" },
  sold: { label: "Sold", className: "bg-navy text-paper" },
  expired: { label: "Expired", className: "bg-line text-steel" },
  rejected: { label: "Rejected", className: "bg-danger-tint text-danger" },
  suspended: { label: "Suspended", className: "bg-danger-tint text-danger" },
  archived: { label: "Archived", className: "bg-line text-steel" },
};

export function ListingStatusBadge({
  status,
  className,
}: {
  status: VehicleStatus;
  className?: string;
}) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-tag px-2 py-0.5 font-data text-[11px] font-medium",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
