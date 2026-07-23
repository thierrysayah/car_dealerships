import Link from "next/link";
import { Plus } from "lucide-react";
import { getCurrentProfile } from "@/lib/permissions";
import { dashboardPathForRole } from "@/features/auth/redirect";
import { signOutAction } from "@/features/auth/actions";
import { roleLabel, roleChipClass } from "@/lib/roles";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/cars", label: "Browse cars" },
  { href: "/dealers", label: "Dealers" },
  { href: "/how-it-works", label: "How it works" },
];

export async function SiteHeader() {
  const user = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Sayarat home">
          <span className="flex h-8 w-8 items-center justify-center rounded-tag bg-petrol font-display text-base font-bold text-paper">
            S
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            Sayarat
          </span>
          <span className="hidden font-data text-[10px] uppercase tracking-widest text-steel sm:inline">
            Lebanon
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-soft transition-colors hover:text-petrol"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/* Tier indicator — always visible so users know who they are. */}
          <span
            className={cn(
              "hidden rounded-tag px-2 py-1 font-data text-[11px] font-medium sm:inline",
              roleChipClass(user?.platformRole),
            )}
            title="Your account tier"
          >
            {roleLabel(user?.platformRole)}
          </span>
          {user ? (
            <>
              <Link
                href={dashboardPathForRole(user.platformRole)}
                className="hidden rounded-tag px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-petrol sm:inline"
              >
                Dashboard
              </Link>
              <form action={signOutAction} className="hidden sm:block">
                <button
                  type="submit"
                  className="rounded-tag px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-petrol"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-tag px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-petrol sm:inline"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/sell-my-car"
            className="inline-flex items-center gap-1.5 rounded-tag bg-amber px-3.5 py-2 font-data text-sm font-semibold text-ink transition-colors hover:brightness-95"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Sell my car
          </Link>
        </div>
      </div>
    </header>
  );
}
