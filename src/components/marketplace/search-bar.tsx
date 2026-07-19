"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = pathname === "/cars" ? pathname : "/cars";
    const next = new URLSearchParams(pathname === "/cars" ? params.toString() : "");
    if (value.trim()) next.set("q", value.trim());
    else next.delete("q");
    next.delete("page");
    router.push(`${target}?${next.toString()}`);
  };

  return (
    <form onSubmit={submit} className={className} role="search">
      <div className="flex items-center gap-2 rounded-tag border border-line bg-surface px-3 focus-within:border-petrol">
        <Search className="h-4 w-4 shrink-0 text-steel" aria-hidden />
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search make, model or city…"
          aria-label="Search cars"
          className="w-full bg-transparent py-2.5 text-sm text-ink outline-none placeholder:text-steel-soft"
        />
        <button
          type="submit"
          className="rounded-tag bg-petrol px-3 py-1.5 font-data text-xs font-semibold text-paper hover:bg-petrol-ink"
        >
          Search
        </button>
      </div>
    </form>
  );
}
