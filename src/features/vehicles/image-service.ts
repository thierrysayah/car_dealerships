import { requireUser, AuthorizationError, assertDealerMembership } from "@/lib/permissions";
import { createServerSupabase } from "@/lib/supabase/server";
import { getImageStorage } from "@/lib/images";
import { EDITABLE_STATUSES } from "@/repositories/seller-listings";
import { DEFAULT_IMAGE_LIMIT, type VehicleImageRecord } from "./image-types";

/*
  Vehicle-image management for private sellers AND dealer members. Ownership +
  editable-state are verified as the signed-in user (RLS also enforces); the bytes
  go to the configured ImageStorage. The image limit is enforced server-side.
*/

export { DEFAULT_IMAGE_LIMIT };
export type { VehicleImageRecord };

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapImage(r: any): VehicleImageRecord {
  return {
    id: r.id,
    url: r.image_url,
    thumbnailUrl: r.thumbnail_url,
    isPrimary: r.is_primary,
    displayOrder: r.display_order,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function assertOwnedEditable(vehicleId: string, profileId: string) {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Not configured.");
  const { data: v } = await supabase
    .from("vehicles")
    .select("id, status, seller_type, seller_profile_id, dealer_id")
    .eq("id", vehicleId)
    .maybeSingle();
  if (!v) throw new AuthorizationError("Listing not found.");

  // Private listing: owner only. Dealer listing: an editor+ member of that dealer.
  if (v.seller_type === "private") {
    if (v.seller_profile_id !== profileId) throw new AuthorizationError();
  } else {
    if (!v.dealer_id) throw new AuthorizationError();
    await assertDealerMembership(v.dealer_id, "editor");
  }

  if (!EDITABLE_STATUSES.includes(v.status)) {
    throw new AuthorizationError("This listing can no longer be edited.");
  }
  return supabase;
}

export async function listVehicleImages(
  vehicleId: string,
): Promise<VehicleImageRecord[]> {
  const user = await requireUser();
  const supabase = await assertOwnedEditable(vehicleId, user.profileId);
  const { data, error } = await supabase
    .from("vehicle_images")
    .select("id, image_url, thumbnail_url, is_primary, display_order")
    .eq("vehicle_id", vehicleId)
    .order("display_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapImage);
}

export async function addVehicleImage(
  vehicleId: string,
  file: { bytes: Uint8Array; contentType: string; filename: string },
): Promise<VehicleImageRecord> {
  const user = await requireUser();
  const supabase = await assertOwnedEditable(vehicleId, user.profileId);

  const { count } = await supabase
    .from("vehicle_images")
    .select("id", { count: "exact", head: true })
    .eq("vehicle_id", vehicleId);
  const existing = count ?? 0;
  if (existing >= DEFAULT_IMAGE_LIMIT) {
    throw new Error(`You can upload up to ${DEFAULT_IMAGE_LIMIT} photos.`);
  }

  const stored = await getImageStorage().upload(file, { folder: vehicleId });

  const { data, error } = await supabase
    .from("vehicle_images")
    .insert({
      vehicle_id: vehicleId,
      cloudinary_public_id: stored.publicId,
      image_url: stored.url,
      thumbnail_url: stored.thumbnailUrl,
      width: stored.width,
      height: stored.height,
      format: stored.format,
      file_size: stored.bytes,
      display_order: existing,
      is_primary: existing === 0, // first image is primary
      moderation_status: "approved",
    })
    .select("id, image_url, thumbnail_url, is_primary, display_order")
    .single();
  if (error) throw new Error(error.message);
  return mapImage(data);
}

export async function reorderImages(
  vehicleId: string,
  orderedIds: string[],
): Promise<void> {
  const user = await requireUser();
  const supabase = await assertOwnedEditable(vehicleId, user.profileId);
  await Promise.all(
    orderedIds.map((id, i) =>
      supabase
        .from("vehicle_images")
        .update({ display_order: i })
        .eq("id", id)
        .eq("vehicle_id", vehicleId),
    ),
  );
}

export async function setPrimaryImage(
  vehicleId: string,
  imageId: string,
): Promise<void> {
  const user = await requireUser();
  const supabase = await assertOwnedEditable(vehicleId, user.profileId);
  // Clear existing primary, then set the new one (unique partial index allows one).
  await supabase
    .from("vehicle_images")
    .update({ is_primary: false })
    .eq("vehicle_id", vehicleId)
    .eq("is_primary", true);
  const { error } = await supabase
    .from("vehicle_images")
    .update({ is_primary: true })
    .eq("id", imageId)
    .eq("vehicle_id", vehicleId);
  if (error) throw new Error(error.message);
}

export async function deleteVehicleImage(
  vehicleId: string,
  imageId: string,
): Promise<void> {
  const user = await requireUser();
  const supabase = await assertOwnedEditable(vehicleId, user.profileId);

  const { data: img } = await supabase
    .from("vehicle_images")
    .select("id, cloudinary_public_id, is_primary")
    .eq("id", imageId)
    .eq("vehicle_id", vehicleId)
    .maybeSingle();
  if (!img) return;

  await supabase.from("vehicle_images").delete().eq("id", imageId);
  if (img.cloudinary_public_id) {
    await getImageStorage().remove(img.cloudinary_public_id).catch(() => {});
  }

  // If we removed the primary, promote the next image.
  if (img.is_primary) {
    const { data: next } = await supabase
      .from("vehicle_images")
      .select("id")
      .eq("vehicle_id", vehicleId)
      .order("display_order")
      .limit(1)
      .maybeSingle();
    if (next) {
      await supabase
        .from("vehicle_images")
        .update({ is_primary: true })
        .eq("id", next.id);
    }
  }
}
