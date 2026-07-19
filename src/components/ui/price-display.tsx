import type { Currency } from "@/types/enums";
import { formatMoney, money } from "@/lib/money";
import { cn } from "@/lib/utils";

/*
  Price is the loudest data point on the page — set in amber, tabular mono, so
  columns of prices align like an odometer. Negotiable shown as a quiet tag.
*/

export function PriceDisplay({
  amountMinor,
  currency,
  negotiable,
  size = "md",
  className,
}: {
  amountMinor: number;
  currency: Currency;
  negotiable?: boolean;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span
        className={cn(
          "font-data font-semibold tracking-tight text-amber-ink",
          size === "lg" ? "text-3xl" : "text-lg",
        )}
      >
        {formatMoney(money(amountMinor, currency))}
      </span>
      <span className="font-data text-[11px] uppercase tracking-wider text-steel">
        {currency}
      </span>
      {negotiable && (
        <span className="font-data text-[11px] uppercase tracking-wider text-steel">
          · Negotiable
        </span>
      )}
    </div>
  );
}
