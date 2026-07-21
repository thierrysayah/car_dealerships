import type { Currency } from "@/types/enums";

/*
  Money is always stored and passed as integer minor units. No floating-point
  arithmetic ever touches a price (spec §28). LBP has no commonly used minor
  unit in practice, but we keep a consistent 2-decimal minor representation in
  the DB and format it as whole units for display.
*/

const CURRENCY_META: Record<Currency, { symbol: string; fractionDigits: number; code: string }> = {
  USD: { symbol: "$", fractionDigits: 2, code: "USD" },
  // LBP is displayed as whole units; stored minor unit is still ×100 for consistency.
  LBP: { symbol: "L£", fractionDigits: 0, code: "LBP" },
};

export interface Money {
  amountMinor: number;
  currency: Currency;
}

export function money(amountMinor: number, currency: Currency): Money {
  if (!Number.isInteger(amountMinor)) {
    throw new Error(`amountMinor must be an integer, received ${amountMinor}`);
  }
  return { amountMinor, currency };
}

/** Convert major units (e.g. 5 dollars) to minor units (500). */
export function toMinor(amountMajor: number, currency: Currency): number {
  const { fractionDigits } = CURRENCY_META[currency];
  // Round to avoid binary FP dust before flooring to an integer.
  return Math.round(amountMajor * 10 ** fractionDigits);
}

/** Convert minor units (500) back to major units (5) for display in inputs. */
export function minorToMajor(amountMinor: number, currency: Currency): number {
  const { fractionDigits } = CURRENCY_META[currency];
  return amountMinor / 10 ** fractionDigits;
}

/** Format money for display, e.g. { 3700000, USD } → "$37,000". */
export function formatMoney(input: Money): string {
  const meta = CURRENCY_META[input.currency];
  const major = input.amountMinor / 10 ** meta.fractionDigits;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: meta.fractionDigits,
  }).format(major);
  return `${meta.symbol}${formatted}`;
}

/** Currency code label, e.g. "USD". */
export function currencyCode(currency: Currency): string {
  return CURRENCY_META[currency].code;
}
