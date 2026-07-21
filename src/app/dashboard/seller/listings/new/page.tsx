import { listMakes } from "@/repositories/catalog";
import { ListingWizard } from "@/features/vehicles/listing-wizard";

export const metadata = { title: "List a car" };

export default async function NewListingPage() {
  const makes = await listMakes();
  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">List a car</h2>
      <ListingWizard makes={makes} />
    </div>
  );
}
