"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard/dealer", label: "Overview", exact: true },
  { href: "/dashboard/dealer/inventory", label: "Inventory", exact: false },
  { href: "/dashboard/dealer/analytics", label: "Analytics", exact: false },
];

export function DealerNav() {
  const pathname = usePathname();
  return (
    <nav className="mt-5 flex gap-1 overflow-x-auto border-b border-line">
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2 font-data text-sm font-medium transition-colors",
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
