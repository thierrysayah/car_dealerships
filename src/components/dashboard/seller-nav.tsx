"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard/seller", label: "Overview", exact: true },
  { href: "/dashboard/seller/listings", label: "Listings", exact: false },
];

export function SellerNav() {
  const pathname = usePathname();
  return (
    <nav className="mt-5 flex gap-1 border-b border-line">
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 font-data text-sm font-medium transition-colors",
              active
                ? "border-petrol text-petrol"
                : "border-transparent text-steel hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
