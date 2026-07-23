import type { PlatformRole } from "@/types/enums";

/** Short, user-facing label for the current tier (shown in the header). */
export function roleLabel(role: PlatformRole | null | undefined): string {
  switch (role) {
    case "platform_admin":
      return "Admin";
    case "platform_moderator":
      return "Moderator";
    case "dealer_admin":
    case "dealer_member":
      return "Dealer";
    case "private_seller":
      return "Private seller";
    default:
      return "Guest";
  }
}

/** Chip styling per tier. */
export function roleChipClass(role: PlatformRole | null | undefined): string {
  switch (role) {
    case "platform_admin":
    case "platform_moderator":
      return "bg-ink text-paper";
    case "dealer_admin":
    case "dealer_member":
      return "bg-petrol-tint text-petrol-ink";
    case "private_seller":
      return "border border-line bg-surface text-steel";
    default:
      return "border border-line bg-surface text-steel";
  }
}
