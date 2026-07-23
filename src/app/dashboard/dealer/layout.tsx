import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/permissions";
import {
  getActiveDealerMembership,
  getMyDealerMemberships,
} from "@/features/dealers/membership";
import { DealerNav } from "@/components/dashboard/dealer-nav";
import { DealerSwitcher } from "@/components/dashboard/dealer-switcher";
import { PublicationPolicyBadge } from "@/components/dealers/publication-policy-badge";
import { VerifiedBadge } from "@/components/ui/badges";

export default async function DealerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentProfile();
  if (!user) redirect("/login?next=/dashboard/dealer");

  const [membership, memberships] = await Promise.all([
    getActiveDealerMembership(),
    getMyDealerMemberships(),
  ]);

  if (!membership) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="eyebrow">Dealer dashboard</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink">
          You&apos;re not part of a dealership yet
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-steel">
          Dealer accounts are set up by the Sayarat team. If your dealership should
          have access, contact us and we&apos;ll add you to it.
        </p>
        <Link
          href="/contact"
          className="mt-5 inline-block rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink"
        >
          Contact us
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Dealer · {membership.role}</p>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-ink">
              {membership.dealerName}
            </h1>
            {membership.verificationStatus === "verified" && <VerifiedBadge />}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {memberships.length > 1 && (
            <DealerSwitcher
              dealers={memberships.map((m) => ({
                dealerId: m.dealerId,
                dealerName: m.dealerName,
              }))}
              activeId={membership.dealerId}
            />
          )}
          <PublicationPolicyBadge policy={membership.publicationPolicy} />
          <Link
            href="/dashboard/dealer/inventory/new"
            className="rounded-tag bg-amber px-4 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
          >
            + Add vehicle
          </Link>
        </div>
      </div>
      <DealerNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
