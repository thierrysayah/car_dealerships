import Link from "next/link";
import { ArrowRight } from "lucide-react";

/*
  Dealer-tier board shown on the homepage above the latest listings: marketplace
  scale at a glance (big numbers), a page-views trend line, and a jump to the
  dealer's full analytics. Presentational — data comes from getPlatformStats().
*/

const W = 640;
const H = 120;
const PAD = 10;

function TrendLine({ data }: { data: { day: string; views: number }[] }) {
  const n = data.length;
  const max = Math.max(1, ...data.map((d) => d.views));
  const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * W);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);

  const line = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d.views).toFixed(1)}`).join(" ");
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;
  const last = data[n - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-petrol)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--color-petrol)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#trendFill)" />
      <path
        d={line}
        fill="none"
        stroke="var(--color-petrol)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {last && (
        <circle cx={x(n - 1)} cy={y(last.views)} r="3.5" fill="var(--color-petrol)" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

export function DealerHomeBoard({
  activeVehicles,
  totalPageViews,
  viewsByDay,
}: {
  activeVehicles: number;
  totalPageViews: number;
  viewsByDay: { day: string; views: number }[];
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10">
      <div className="rounded-card border border-line bg-surface p-6 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="eyebrow">Your marketplace</p>
          <Link
            href="/dashboard/dealer/analytics"
            className="inline-flex items-center gap-1.5 rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
          >
            Full analytics <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="grid items-center gap-6 md:grid-cols-2">
          {/* Trend line — left half */}
          <div className="min-w-0">
            <TrendLine data={viewsByDay} />
            <p className="mt-2 font-data text-[11px] uppercase tracking-wider text-steel">
              Page views · last 14 days
            </p>
          </div>

          {/* Numbers — right half, side by side */}
          <div className="grid grid-cols-2 gap-6 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <div>
              <p className="font-data text-5xl font-semibold leading-none tracking-tight text-ink">
                {totalPageViews.toLocaleString()}
              </p>
              <p className="mt-1.5 text-sm text-steel">Page views</p>
            </div>
            <div>
              <p className="font-data text-5xl font-semibold leading-none tracking-tight text-ink">
                {activeVehicles.toLocaleString()}
              </p>
              <p className="mt-1.5 text-sm text-steel">Vehicles listed</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
