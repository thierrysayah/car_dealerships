import type { Vehicle } from "@/types/models";
import { formatMoney, money } from "@/lib/money";

/*
  WhatsApp deep link with a prefilled enquiry (spec §10). A normal wa.me link —
  no WhatsApp Business API needed for the MVP.
*/

export function whatsappHref(
  vehicle: Vehicle,
  listingUrl: string,
  whatsappNumber: string | null,
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  if (!digits) return null;

  const price = formatMoney(money(vehicle.priceMinor, vehicle.currency));
  const message = [
    `Hello, I am interested in the ${vehicle.year} ${vehicle.make} ${vehicle.model} listed for ${price} ${vehicle.currency}.`,
    "Is it still available?",
    `Listing: ${listingUrl}`,
  ].join("\n");

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : null;
}
