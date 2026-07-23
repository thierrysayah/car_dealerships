import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getActiveDealerMembership } from "@/features/dealers/membership";
import { getDealerInventorySummary } from "@/repositories/dealer-inventory";
import { getDealerGlimpse } from "@/repositories/dealer-analytics";
import { publicationPolicyExplanation } from "@/components/dealers/publication-policy-badge";

export const metadata = { title: "Dealer overview" };

export default async function DealerOverviewPage() {
  const membership = await getActiveDealerMembership();
  if (!membership) return null;
  const [summary, glimpse] = await Promise.all([
    getDealerInventorySummary(membership.dealerId),
    getDealerGlimpse(membership.dealerId),
  ]);

  const inventory = [
    { label: "Active", value: summary.active },
    { label: "Reserved", value: summary.reserved },
    { label: "Sold", value: summary.sold },
    { label: "Under review", value: summary.pendingReview },
    { label: "Changes requested", value: summary.changesRequested },
    { label: "Drafts", value: summary.draft },
  ];

  return (
    <div className="space-y-6">
      {/* Top listings by views */}
      {glimpse.topByViews.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Top listings by views</p>
            <Link
              href="/dashboard/dealer/analytics"
              className="inline-flex items-center gap-1 font-data text-sm font-medium text-petrol hover:underline"
            >
              Full analytics <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="divide-y divide-line rounded-card border border-line bg-surface">
            {glimpse.topByViews.map((v, i) => (
              <div key={v.vehicleId} className="flex items-center justify-between px-4 py-3">
                <span className="flex items-center gap-3">
                  <span className="font-data text-sm text-steel">{i + 1}</span>
                  <span className="font-display text-sm font-semibold text-ink">{v.title}</span>
                </span>
                <span className="font-data text-sm text-steel">
                  {v.views} view{v.views === 1 ? "" : "s"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inventory */}
      <section>
        <p className="eyebrow mb-3">Inventory</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {inventory.map((c) => (
            <div key={c.label} className="rounded-card border border-line bg-surface p-4">
              <p className="font-data text-3xl font-semibold text-ink">{c.value}</p>
              <p className="mt-1 text-xs text-steel">{c.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-card border border-line bg-surface p-5">
        <p className="eyebrow">Publishing</p>
        <p className="mt-1 text-sm text-ink">
          {publicationPolicyExplanation(membership.publicationPolicy)}
        </p>
        <p className="mt-1 text-xs text-steel">
          Only Sayarat administrators can change this policy.
        </p>
      </div>
    </div>
  );
}
