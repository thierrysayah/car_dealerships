import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/permissions";
import { SellerNav } from "@/components/dashboard/seller-nav";

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentProfile();
  if (!user) redirect("/login?next=/dashboard/seller");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Private seller</p>
          <h1 className="font-display text-2xl font-bold text-ink">Your dashboard</h1>
        </div>
        <Link
          href="/dashboard/seller/listings/new"
          className="rounded-tag bg-amber px-4 py-2.5 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong"
        >
          + List a car
        </Link>
      </div>
      <SellerNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
