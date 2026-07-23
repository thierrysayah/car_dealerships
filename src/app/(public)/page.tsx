import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, MessageCircle, FileCheck } from "lucide-react";
import { searchVehicles } from "@/repositories/vehicles";
import { listDealers } from "@/repositories/dealers";
import { getPlatformStats } from "@/repositories/platform-stats";
import { getMyDealerMemberships } from "@/features/dealers/membership";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { DealerCard } from "@/components/dealers/dealer-card";
import { SearchBar } from "@/components/marketplace/search-bar";
import { DealerHomeBoard } from "@/components/dealers/dealer-home-board";
import { HeroWireframe } from "@/components/hero-wireframe";
import { HERO_WIREFRAMES } from "@/lib/wireframes";

const QUICK = [
  { label: "SUV", href: "/cars?bodyType=suv" },
  { label: "Sedan", href: "/cars?bodyType=sedan" },
  { label: "Pickup", href: "/cars?bodyType=pickup" },
  { label: "Hybrid", href: "/cars?fuelType=hybrid" },
  { label: "Under $10k", href: "/cars?priceMax=10000" },
];

const SELL_STEPS = [
  { n: "01", title: "List your car", body: "Add photos and details in a short guided form." },
  { n: "02", title: "Pay & submit", body: "USD 5 for 30 days. Your listing goes to review." },
  { n: "03", title: "Get enquiries", body: "Buyers reach you on WhatsApp or by phone." },
];

export default async function HomePage() {
  const memberships = await getMyDealerMemberships();
  // Platform stats are a dealer-tier insight (dealers + staff who manage dealers).
  const isDealerTier = memberships.length > 0;
  const [latest, dealers, stats] = await Promise.all([
    // Dealers browse the marketplace to find private sellers to source from —
    // so their "Latest listings" surfaces private cars only.
    searchVehicles(isDealerTier ? { sellerType: "private" } : {}, "newest", 1, 8),
    listDealers(),
    getPlatformStats(),
  ]);

  return (
    <>
      {/* Hero — trust thesis over a deep-navy instrument-panel field. */}
      <section
        className="relative overflow-hidden bg-navy text-paper"
        style={{
          backgroundImage:
            "radial-gradient(circle at 75% 30%, rgba(0, 102, 255, 0.18) 0%, transparent 42%)",
        }}
      >
        {/* Blueprint car wireframes — crossfades through the pool (see lib/wireframes). */}
        <HeroWireframe images={HERO_WIREFRAMES} />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="eyebrow text-amber">Used cars · Lebanon</p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            Every car, on the record.
          </h1>
          <p className="mt-4 max-w-xl text-base text-paper/70">
            Browse verified dealer and private listings across Lebanon. The specs
            you need — mileage, history, price — laid out plainly before you call.
          </p>

          <div className="mt-8 max-w-2xl">
            <Suspense fallback={<div className="h-[46px] rounded-tag bg-paper/10" />}>
              <SearchBar />
            </Suspense>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="rounded-tag border border-paper/20 bg-paper/5 px-3 py-1.5 font-data text-xs text-paper/90 transition-colors hover:border-blue-bright hover:text-blue-bright"
              >
                {q.label}
              </Link>
            ))}
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-3 font-data text-sm text-paper/70">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-bright" aria-hidden />
              Verified dealers
            </div>
            <div className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-amber" aria-hidden />
              Reviewed listings
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-blue-bright" aria-hidden />
              Contact by WhatsApp
            </div>
          </dl>
        </div>
      </section>

      {/* Dealer-tier board — marketplace pulse + jump to analytics. */}
      {isDealerTier && (
        <DealerHomeBoard
          activeVehicles={stats.activeVehicles}
          totalPageViews={stats.totalPageViews}
          viewsByDay={stats.viewsByDay}
        />
      )}

      {/* Latest listings — private-only for dealers (sourcing view) */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">
              {isDealerTier ? "Sourcing" : "Fresh on the market"}
            </p>
            <h2 className="font-display text-3xl font-bold text-ink">
              {isDealerTier ? "Latest private listings" : "Latest listings"}
            </h2>
          </div>
          <Link
            href={isDealerTier ? "/cars?sellerType=private" : "/cars"}
            className="inline-flex items-center gap-1.5 font-data text-sm font-medium text-petrol hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {latest.items.map((v, i) => (
            <VehicleCard key={v.id} vehicle={v} priority={i < 4} />
          ))}
        </div>
      </section>

      {/* Sell steps — a real sequence, so numbering earns its place. */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="eyebrow">Selling privately</p>
          <h2 className="font-display text-3xl font-bold text-ink">
            List your car in minutes
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SELL_STEPS.map((s) => (
              <div key={s.n} className="rounded-card border border-line bg-paper p-5">
                <span className="font-data text-2xl font-semibold text-amber-ink">
                  {s.n}
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-steel">{s.body}</p>
              </div>
            ))}
          </div>
          <Link
            href="/sell-my-car"
            className="mt-6 inline-flex items-center gap-1.5 rounded-tag bg-amber px-4 py-2.5 font-data text-sm font-semibold text-ink hover:brightness-95"
          >
            Sell my car <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* Dealers */}
      {dealers.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Trusted storefronts</p>
              <h2 className="font-display text-3xl font-bold text-ink">Verified dealers</h2>
            </div>
            <Link
              href="/dealers"
              className="inline-flex items-center gap-1.5 font-data text-sm font-medium text-petrol hover:underline"
            >
              All dealers <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {dealers.map((d) => (
              <DealerCard key={d.id} dealer={d} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
