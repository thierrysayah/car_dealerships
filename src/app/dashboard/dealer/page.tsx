import { getActiveDealerMembership } from "@/features/dealers/membership";
import { getDealerInventorySummary } from "@/repositories/dealer-inventory";
import { publicationPolicyExplanation } from "@/components/dealers/publication-policy-badge";

export const metadata = { title: "Dealer overview" };

export default async function DealerOverviewPage() {
  const membership = await getActiveDealerMembership();
  if (!membership) return null;
  const summary = await getDealerInventorySummary(membership.dealerId);

  const cards = [
    { label: "Active", value: summary.active },
    { label: "Reserved", value: summary.reserved },
    { label: "Sold", value: summary.sold },
    { label: "Under review", value: summary.pendingReview },
    { label: "Changes requested", value: summary.changesRequested },
    { label: "Drafts", value: summary.draft },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-card border border-line bg-surface p-4">
            <p className="font-data text-3xl font-semibold text-ink">{c.value}</p>
            <p className="mt-1 text-xs text-steel">{c.label}</p>
          </div>
        ))}
      </div>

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
