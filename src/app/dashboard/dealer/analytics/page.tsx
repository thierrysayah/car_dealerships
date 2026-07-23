import Link from "next/link";
import { getActiveDealerMembership } from "@/features/dealers/membership";
import { getDealerAnalyticsDetail } from "@/repositories/dealer-analytics";
import { label } from "@/lib/format";

export const metadata = { title: "Analytics" };

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      <p className="eyebrow mb-3">{title}</p>
      {children}
    </section>
  );
}

function BarRow({ name, value, max }: { name: string; value: number; max: number }) {
  const pct = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 shrink-0 truncate text-sm text-ink">{name}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-petrol" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-right font-data text-sm text-steel">{value}</span>
    </div>
  );
}

export default async function DealerAnalyticsPage() {
  const membership = await getActiveDealerMembership();
  if (!membership) return null;
  const d = await getDealerAnalyticsDetail(membership.dealerId);

  const maxDay = Math.max(1, ...d.viewsByDay.map((x) => x.visitors));
  const empty =
    d.viewsByDay.length === 0 && d.topByViews.length === 0 && d.channels.length === 0;

  if (empty) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 text-center">
        <p className="text-sm text-steel">
          No activity yet in the last 30 days. Once buyers view your listings and
          storefront, their visits and enquiries show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Listing visitors · last 30 days">
          {d.viewsByDay.length === 0 ? (
            <p className="text-sm text-steel">No views yet.</p>
          ) : (
            <div className="flex h-40 items-end gap-1">
              {d.viewsByDay.map((x) => (
                <div key={x.day} className="flex flex-1 flex-col items-center gap-1" title={`${x.day}: ${x.visitors}`}>
                  <div
                    className="w-full rounded-t bg-petrol"
                    style={{ height: `${Math.max(4, (x.visitors / maxDay) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="View → contact conversion">
          <p className="font-data text-4xl font-semibold text-ink">{d.conversionPct}%</p>
          <p className="mt-1 text-sm text-steel">
            of listing visitors contacted you (WhatsApp, phone or form).
          </p>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Top listings by views">
          {d.topByViews.length === 0 ? (
            <p className="text-sm text-steel">No views yet.</p>
          ) : (
            <div className="space-y-2">
              {d.topByViews.map((v) => (
                <BarRow key={v.vehicleId} name={v.title} value={v.views} max={d.topByViews[0].views} />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Top listings by enquiries">
          {d.topByEnquiries.length === 0 ? (
            <p className="text-sm text-steel">No enquiries yet.</p>
          ) : (
            <div className="space-y-2">
              {d.topByEnquiries.map((v) => (
                <BarRow key={v.vehicleId} name={v.title} value={v.enquiries} max={d.topByEnquiries[0].enquiries} />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Where views come from">
          {d.sources.length === 0 ? (
            <p className="text-sm text-steel">No data yet.</p>
          ) : (
            <div className="space-y-2">
              {d.sources.map((s) => (
                <BarRow key={s.source} name={label(s.source)} value={s.count} max={d.sources[0].count} />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Enquiries by channel">
          {d.channels.length === 0 ? (
            <p className="text-sm text-steel">No enquiries yet.</p>
          ) : (
            <div className="space-y-2">
              {d.channels.map((c) => (
                <BarRow key={c.channel} name={label(c.channel)} value={c.count} max={d.channels[0].count} />
              ))}
            </div>
          )}
        </Panel>
      </div>

      <p className="text-center font-data text-xs text-steel">
        In-app analytics · <Link href="/dashboard/dealer" className="text-petrol hover:underline">back to overview</Link>
      </p>
    </div>
  );
}
