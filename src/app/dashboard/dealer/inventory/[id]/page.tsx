import { notFound } from "next/navigation";
import { getActiveDealerMembership } from "@/features/dealers/membership";
import { listMakes, listModels } from "@/repositories/catalog";
import { listBranches } from "@/repositories/branches";
import { getDealerVehicleInput } from "@/repositories/dealer-inventory";
import { listVehicleImages } from "@/features/vehicles/image-service";
import { DealerVehicleForm } from "@/features/dealers/dealer-vehicle-form";

export const metadata = { title: "Manage vehicle" };

export default async function ManageDealerVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const membership = await getActiveDealerMembership();
  if (!membership) return null;

  const vehicle = await getDealerVehicleInput(membership.dealerId, id);
  if (!vehicle) notFound();

  const [makes, initialModels, branches, initialImages] = await Promise.all([
    listMakes(),
    vehicle.makeId ? listModels(vehicle.makeId) : Promise.resolve([]),
    listBranches(membership.dealerId),
    listVehicleImages(id).catch(() => []),
  ]);

  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Manage vehicle</h2>
      <DealerVehicleForm
        dealerId={membership.dealerId}
        vehicleId={id}
        initial={vehicle}
        makes={makes}
        initialModels={initialModels}
        branches={branches}
        policy={membership.publicationPolicy}
        initialImages={initialImages}
      />
    </div>
  );
}
