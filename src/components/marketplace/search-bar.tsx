"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Scope = "cars" | "dealers";

export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [scope, setScope] = useState<Scope>(
    pathname.startsWith("/dealers") ? "dealers" : "cars",
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim();

    if (scope === "dealers") {
      const next = new URLSearchParams();
      if (q) next.set("q", q);
      router.push(next.toString() ? `/dealers?${next.toString()}` : "/dealers");
      return;
    }

    // Cars: preserve existing filters when already on the marketplace.
    const onCars = pathname === "/cars";
    const next = new URLSearchParams(onCars ? params.toString() : "");
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    router.push(`/cars?${next.toString()}`);
  };

  const tab = (s: Scope, labelText: string) => (
    <button
      type="button"
      onClick={() => setScope(s)}
      aria-pressed={scope === s}
      className={cn(
        "rounded-tag px-2.5 py-1 font-data text-xs font-semibold transition-colors",
        scope === s ? "bg-petrol text-paper" : "text-steel hover:text-ink",
      )}
    >
      {labelText}
    </button>
  );

  return (
    <form onSubmit={submit} className={className} role="search">
      <div className="flex items-center gap-2 rounded-tag border border-line bg-surface px-2 focus-within:border-petrol">
        <div className="flex shrink-0 items-center gap-0.5 border-r border-line pr-1.5">
          {tab("cars", "Cars")}
          {tab("dealers", "Dealers")}
        </div>
        <Search className="h-4 w-4 shrink-0 text-steel" aria-hidden />
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            scope === "dealers"
              ? "Search dealership or city…"
              : "Search make, model or city…"
          }
          aria-label={scope === "dealers" ? "Search dealerships" : "Search cars"}
          className="w-full bg-transparent py-2.5 text-sm text-ink outline-none placeholder:text-steel-soft"
        />
        <button
          type="submit"
          className="shrink-0 rounded-tag bg-petrol px-3 py-1.5 font-data text-xs font-semibold text-paper hover:bg-petrol-ink"
        >
          Search
        </button>
      </div>
    </form>
  );
}
