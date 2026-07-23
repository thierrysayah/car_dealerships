import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, MapPin, Flag } from "lucide-react";
import { getVehicleByReference } from "@/repositories/vehicles";
import { parseListingReference, vehicleHref, dealerHref } from "@/lib/routes";
import { whatsappHref, telHref } from "@/lib/whatsapp";
import { formatMoney, money } from "@/lib/money";
import { formatMileage, formatDate, label } from "@/lib/format";
import { env } from "@/lib/config/env";
import { PriceDisplay } from "@/components/ui/price-display";
import { SellerTypeBadge, VerifiedBadge, ListingStatusBadge } from "@/components/ui/badges";
import { ImageGallery } from "@/components/vehicles/image-gallery";
import { ContactActions } from "@/components/vehicles/contact-actions";
import { ShareButton } from "@/components/vehicles/share-button";
import { ViewTracker } from "@/components/analytics/view-tracker";
import type { Vehicle } from "@/types/models";

/** Sold stays reachable by URL with a badge; other non-public states 404 (spec §9). */
function isViewableByUrl(v: Vehicle): boolean {
  if (v.status === "sold") return true;
  return (
    v.status === "active" &&
    (v.moderationStatus === "approved" || v.moderationStatus === "not_required")
  );
}

async function load(slug: string): Promise<Vehicle | null> {
  const ref = parseListingReference(slug);
  if (!ref) return null;
  const vehicle = await getVehicleByReference(ref);
  if (!vehicle || !isViewableByUrl(vehicle)) return null;
  return vehicle;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await load(slug);
  if (!vehicle) return { title: "Listing not found" };
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  return {
    title,
    description:
      vehicle.description ??
      `${title} for sale in ${vehicle.city ?? "Lebanon"}. Contact the seller on Sayarat.`,
    alternates: { canonical: vehicleHref(vehicle) },
  };
}

function SpecRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line py-2.5 last:border-0">
      <dt className="text-sm text-steel">{k}</dt>
      <dd className="font-data text-sm text-ink">{v}</dd>
    </div>
  );
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await load(slug);
  if (!vehicle) notFound();

  const listingUrl = `${env.NEXT_PUBLIC_APP_URL}${vehicleHref(vehicle)}`;
  const wa = whatsappHref(vehicle, listingUrl, vehicle.seller.whatsappNumber);
  const tel = telHref(vehicle.seller.phone);
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  const specs: { k: string; v: string }[] = [
    { k: "Year", v: String(vehicle.year) },
    { k: "Mileage", v: formatMileage(vehicle.mileage, vehicle.mileageUnit) },
    { k: "Transmission", v: label(vehicle.transmission) },
    { k: "Fuel", v: label(vehicle.fuelType) },
    { k: "Body type", v: label(vehicle.bodyType) },
    { k: "Drivetrain", v: label(vehicle.drivetrain) },
    { k: "Engine", v: vehicle.engineSize ?? "—" },
    { k: "Cylinders", v: vehicle.cylinders != null ? String(vehicle.cylinders) : "—" },
    { k: "Exterior", v: vehicle.exteriorColor ?? "—" },
    { k: "Interior", v: vehicle.interiorColor ?? "—" },
    { k: "Condition", v: label(vehicle.condition) },
    { k: "Owners", v: vehicle.numberOfOwners != null ? String(vehicle.numberOfOwners) : "—" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-28 lg:pb-6">
      <ViewTracker type="vehicle_view" vehicleId={vehicle.id} dealerId={vehicle.dealerId} />
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1 text-xs text-steel" aria-label="Breadcrumb">
        <Link href="/cars" className="hover:text-petrol">
          Cars
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span className="text-ink-soft">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Left: gallery + specs + description */}
        <div className="min-w-0">
          <ImageGallery vehicle={vehicle} />

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {vehicle.seller.verified ? (
              <VerifiedBadge />
            ) : (
              <SellerTypeBadge sellerType={vehicle.sellerType} />
            )}
            {vehicle.status === "sold" && <ListingStatusBadge status="sold" />}
            {vehicle.negotiable && (
              <span className="font-data text-xs uppercase tracking-wider text-steel">
                Negotiable
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-ink">
            {title}
            {vehicle.trim && (
              <span className="font-body text-xl font-normal text-steel"> {vehicle.trim}</span>
            )}
          </h1>

          {vehicle.city && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-steel">
              <MapPin className="h-4 w-4" aria-hidden />
              {vehicle.city}
            </p>
          )}

          <section className="mt-6">
            <h2 className="eyebrow mb-2">Specifications</h2>
            <dl className="grid rounded-card border border-line bg-surface px-4 sm:grid-cols-2 sm:gap-x-8">
              {specs.map((s) => (
                <SpecRow key={s.k} k={s.k} v={s.v} />
              ))}
            </dl>
          </section>

          {vehicle.description && (
            <section className="mt-6">
              <h2 className="eyebrow mb-2">Description</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                {vehicle.description}
              </p>
            </section>
          )}

          {(vehicle.serviceHistory || vehicle.accidentHistory) && (
            <section className="mt-6">
              <h2 className="eyebrow mb-2">History</h2>
              <dl className="rounded-card border border-line bg-surface px-4">
                {vehicle.serviceHistory && (
                  <SpecRow k="Service history" v={vehicle.serviceHistory} />
                )}
                {vehicle.accidentHistory && (
                  <SpecRow k="Accident history" v={vehicle.accidentHistory} />
                )}
              </dl>
            </section>
          )}

          <p className="mt-6 text-xs text-steel">
            Listing {vehicle.listingReference} · Published {formatDate(vehicle.publishedAt)} ·
            Vehicle condition not independently verified.
          </p>
        </div>

        {/* Right: sticky contact card (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-4 rounded-card border border-line bg-surface p-5">
            <PriceDisplay
              amountMinor={vehicle.priceMinor}
              currency={vehicle.currency}
              negotiable={vehicle.negotiable}
              size="lg"
            />

            <div className="rounded-tag bg-paper p-3">
              <p className="eyebrow mb-1">
                {vehicle.sellerType === "dealer" ? "Dealer" : "Private seller"}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-semibold text-ink">
                  {vehicle.seller.displayName}
                </span>
                {vehicle.seller.verified && <VerifiedBadge />}
              </div>
              {vehicle.seller.dealerSlug && (
                <Link
                  href={dealerHref(vehicle.seller.dealerSlug)}
                  className="mt-1 inline-block font-data text-xs text-petrol hover:underline"
                >
                  View storefront →
                </Link>
              )}
            </div>

            {vehicle.status === "sold" ? (
              <p className="rounded-tag bg-navy px-4 py-3 text-center font-data text-sm text-paper">
                This car has been sold.
              </p>
            ) : (
              <ContactActions
                vehicleId={vehicle.id}
                whatsappHref={wa}
                telHref={tel}
                layout="stack"
              />
            )}

            <div className="flex items-center justify-between pt-1">
              <ShareButton url={listingUrl} title={title} />
              <Link
                href={`/contact?ref=${vehicle.listingReference}`}
                className="inline-flex items-center gap-1.5 font-data text-xs text-steel hover:text-danger"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden />
                Report
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky mobile action bar */}
      {vehicle.status !== "sold" && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <div className="shrink-0">
              <span className="font-data text-lg font-semibold tracking-tight text-amber-ink">
                {formatMoney(money(vehicle.priceMinor, vehicle.currency))}
              </span>
            </div>
            <div className="flex-1">
              <ContactActions vehicleId={vehicle.id} whatsappHref={wa} telHref={tel} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
