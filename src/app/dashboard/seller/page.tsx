import Link from "next/link";
import { getCurrentProfile } from "@/lib/permissions";
import { listOwnListings } from "@/repositories/seller-listings";
import type { VehicleStatus } from "@/types/enums";

export const metadata = { title: "Seller overview" };

const SUMMARY: { label: string; statuses: VehicleStatus[] }[] = [
  { label: "Drafts", statuses: ["draft"] },
  { label: "Awaiting payment", statuses: ["pending_payment", "payment_processing"] },
  { label: "Under review", statuses: ["pending_review"] },
  { label: "Changes requested", statuses: ["changes_requested"] },
  { label: "Active", statuses: ["active"] },
  { label: "Expired", statuses: ["expired"] },
];

export default async function SellerOverviewPage() {
  const user = await getCurrentProfile();
  const listings = user ? await listOwnListings(user.profileId) : [];
  const count = (statuses: VehicleStatus[]) =>
    listings.filter((l) => statuses.includes(l.status)).length;

  return (
    <div>
      {listings.length === 0 ? (
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <h2 className="font-display text-xl font-semibold text-ink">
            List your first car
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-steel">
            Add the details, upload photos, and reach buyers across Lebanon. It only
            takes a few minutes.
          </p>
          <Link
            href="/dashboard/seller/listings/new"
            className="mt-5 inline-block rounded-tag bg-amber px-5 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
          >
            + List a car
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SUMMARY.map((s) => (
            <div key={s.label} className="rounded-card border border-line bg-surface p-4">
              <p className="font-data text-3xl font-semibold text-ink">
                {count(s.statuses)}
              </p>
              <p className="mt-1 text-xs text-steel">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
