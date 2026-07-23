import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { getDealerBySlug } from "@/repositories/dealers";
import { getVehiclesForDealer } from "@/repositories/vehicles";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { VerifiedBadge } from "@/components/ui/badges";
import { ShareButton } from "@/components/vehicles/share-button";
import { CarWireframe } from "@/components/car-wireframe";
import { pickWireframe } from "@/lib/wireframes";
import { ViewTracker } from "@/components/analytics/view-tracker";
import { EmptyState } from "@/components/ui/states";
import { isPubliclyListable } from "@/services/marketplace-query";
import { telHref } from "@/lib/whatsapp";
import { env } from "@/lib/config/env";
import { dealerHref } from "@/lib/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dealer = await getDealerBySlug(slug);
  if (!dealer) return { title: "Dealer not found" };
  return {
    title: dealer.name,
    description:
      dealer.description ?? `${dealer.name} — used-car dealership in ${dealer.city ?? "Lebanon"}.`,
    alternates: { canonical: dealerHref(dealer.slug) },
  };
}

export default async function DealerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dealer = await getDealerBySlug(slug);
  if (!dealer || dealer.status !== "active") notFound();

  const inventory = (await getVehiclesForDealer(dealer.id)).filter(isPubliclyListable);
  const verified = dealer.verificationStatus === "verified";
  const tel = telHref(dealer.phone);

  return (
    <div>
      <ViewTracker type="storefront_view" dealerId={dealer.id} source="storefront" />
      {/* Cover / header */}
      <div className="relative overflow-hidden bg-navy text-paper">
        <CarWireframe
          src={pickWireframe(dealer.slug)}
          className="absolute -right-12 top-1/2 hidden h-[150%] w-1/2 max-w-xl -translate-y-1/2 object-contain opacity-25 md:block"
          style={{
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 45%)",
            maskImage: "linear-gradient(to right, transparent 0%, #000 45%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-card bg-petrol font-display text-2xl font-bold text-paper">
              {dealer.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-bold">{dealer.name}</h1>
                {verified && <VerifiedBadge />}
              </div>
              {dealer.description && (
                <p className="mt-2 max-w-2xl text-sm text-paper/70">{dealer.description}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 font-data text-xs text-paper/70">
                {dealer.city && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {dealer.city}
                  </span>
                )}
                {dealer.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" aria-hidden />
                    {dealer.phone}
                  </span>
                )}
                {dealer.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" aria-hidden />
                    {dealer.email}
                  </span>
                )}
                {dealer.websiteUrl && (
                  <a
                    href={dealer.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-blue-bright"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden />
                    Website
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Sidebar: branches + contact */}
          <aside className="space-y-4">
            <div className="rounded-card border border-line bg-surface p-4">
              <h2 className="eyebrow mb-2">Contact</h2>
              {tel && (
                <a
                  href={tel}
                  className="mb-2 flex w-full items-center justify-center gap-2 rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  Call dealer
                </a>
              )}
              <ShareButton
                url={`${env.NEXT_PUBLIC_APP_URL}${dealerHref(dealer.slug)}`}
                title={dealer.name}
              />
            </div>

            {dealer.branches.length > 0 && (
              <div className="rounded-card border border-line bg-surface p-4">
                <h2 className="eyebrow mb-2">Branches</h2>
                <ul className="space-y-3">
                  {dealer.branches.map((b) => (
                    <li key={b.id} className="text-sm">
                      <p className="font-medium text-ink">
                        {b.name}
                        {b.isPrimary && (
                          <span className="ml-1.5 font-data text-[11px] text-steel">
                            · Main
                          </span>
                        )}
                      </p>
                      {b.address && <p className="text-steel">{b.address}</p>}
                      {b.phone && (
                        <p className="font-data text-xs text-steel">{b.phone}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          {/* Inventory */}
          <div>
            <div className="mb-4 flex items-end justify-between">
              <h2 className="font-display text-2xl font-bold text-ink">Current inventory</h2>
              <span className="font-data text-sm text-steel">
                {inventory.length} {inventory.length === 1 ? "car" : "cars"}
              </span>
            </div>
            {inventory.length === 0 ? (
              <EmptyState
                title="No active listings"
                description="This dealer has no cars listed right now. Check back soon."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {inventory.map((v, i) => (
                  <VehicleCard key={v.id} vehicle={v} priority={i < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
