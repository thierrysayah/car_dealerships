import Link from "next/link";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/cars", label: "Browse cars" },
      { href: "/cars?sellerType=private", label: "Private sellers" },
      { href: "/cars?sellerType=dealer", label: "Dealer inventory" },
      { href: "/dealers", label: "Dealers" },
    ],
  },
  {
    title: "Sell",
    links: [
      { href: "/sell-my-car", label: "Sell my car" },
      { href: "/pricing", label: "Listing pricing" },
      { href: "/how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-tag bg-petrol font-display text-sm font-bold text-paper">
              S
            </span>
            <span className="font-display text-lg font-bold text-paper">Sayarat</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-dark">
            Used cars in Lebanon, listed by verified dealers and private sellers.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="eyebrow text-muted-dark">{col.title}</h4>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-dark transition-colors hover:text-blue-bright"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-muted-dark sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Sayarat. Vehicle condition not independently verified.</p>
          <p className="font-data">Beirut · Lebanon</p>
        </div>
      </div>
    </footer>
  );
}
