import { listMakes } from "@/repositories/catalog";
import { listActivePackages } from "@/repositories/packages";
import { ListingWizard } from "@/features/vehicles/listing-wizard";

export const metadata = { title: "List a car" };

export default async function NewListingPage() {
  const [makes, packages] = await Promise.all([
    listMakes(),
    listActivePackages("private"),
  ]);
  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">List a car</h2>
      <ListingWizard makes={makes} listingPackage={packages[0] ?? null} />
    </div>
  );
}
