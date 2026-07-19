import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Server-rendered pagination — plain links, so it works without JS and is crawlable. */
export function Pagination({
  page,
  pageCount,
  searchParams,
}: {
  page: number;
  pageCount: number;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (pageCount <= 1) return null;

  const href = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (typeof v === "string" && k !== "page") next.set(k, v);
    }
    next.set("page", String(p));
    return `/cars?${next.toString()}`;
  };

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          className="flex h-9 items-center gap-1 rounded-tag border border-line bg-surface px-3 font-data text-sm text-ink hover:border-petrol"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden /> Prev
        </Link>
      )}
      {pages.map((p, i) => {
        const gap = i > 0 && p - pages[i - 1] > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {gap && <span className="px-1 text-steel-soft">…</span>}
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-tag font-data text-sm ${
                p === page
                  ? "bg-petrol text-paper"
                  : "border border-line bg-surface text-ink hover:border-petrol"
              }`}
            >
              {p}
            </Link>
          </span>
        );
      })}
      {page < pageCount && (
        <Link
          href={href(page + 1)}
          className="flex h-9 items-center gap-1 rounded-tag border border-line bg-surface px-3 font-data text-sm text-ink hover:border-petrol"
        >
          Next <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
