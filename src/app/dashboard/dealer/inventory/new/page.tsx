import { getActiveDealerMembership } from "@/features/dealers/membership";
import { listMakes } from "@/repositories/catalog";
import { listBranches } from "@/repositories/branches";
import { DealerVehicleForm } from "@/features/dealers/dealer-vehicle-form";

export const metadata = { title: "Add vehicle" };

export default async function NewDealerVehiclePage() {
  const membership = await getActiveDealerMembership();
  if (!membership) return null;
  const [makes, branches] = await Promise.all([
    listMakes(),
    listBranches(membership.dealerId),
  ]);

  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Add a vehicle</h2>
      <DealerVehicleForm
        dealerId={membership.dealerId}
        makes={makes}
        branches={branches}
        policy={membership.publicationPolicy}
      />
    </div>
  );
}
