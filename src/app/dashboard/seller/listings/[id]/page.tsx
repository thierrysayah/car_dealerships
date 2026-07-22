import { notFound, redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/permissions";
import { listMakes, listModels } from "@/repositories/catalog";
import { listActivePackages } from "@/repositories/packages";
import { getOwnListingInput, EDITABLE_STATUSES } from "@/repositories/seller-listings";
import { listVehicleImages } from "@/features/vehicles/image-service";
import { ListingWizard } from "@/features/vehicles/listing-wizard";

export const metadata = { title: "Edit listing" };

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentProfile();
  if (!user) redirect(`/login?next=/dashboard/seller/listings/${id}`);

  const listing = await getOwnListingInput(id, user.profileId);
  if (!listing) notFound();

  // Only draft / changes-requested listings are editable in the wizard.
  if (!EDITABLE_STATUSES.includes(listing.status)) {
    redirect("/dashboard/seller/listings");
  }

  const [makes, initialModels, packages, initialImages] = await Promise.all([
    listMakes(),
    listing.makeId ? listModels(listing.makeId) : Promise.resolve([]),
    listActivePackages("private"),
    listVehicleImages(id),
  ]);

  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Edit listing</h2>
      <ListingWizard
        listingId={id}
        initial={listing}
        makes={makes}
        initialModels={initialModels}
        listingPackage={packages[0] ?? null}
        initialImages={initialImages}
      />
    </div>
  );
}
