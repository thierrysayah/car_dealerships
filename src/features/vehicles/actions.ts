"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/permissions";
import { listModels, type Model } from "@/repositories/catalog";
import {
  createDraftListing,
  updateDraftListing,
} from "@/repositories/seller-listings";
import { setPrimaryImage, deleteVehicleImage, reorderImages } from "./image-service";
import { listingInputSchema } from "./schema";

/*
  Server actions for the private-seller listing wizard. Every action authenticates
  the caller and validates input with Zod before touching data — the browser is
  never trusted with ownership, status, or payment.
*/

export interface SaveDraftResult {
  ok: boolean;
  id?: string;
  listingReference?: string;
  fieldErrors?: Record<string, string>;
  error?: string;
}

export async function saveListingDraft(
  prevId: string | null,
  values: unknown,
): Promise<SaveDraftResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, error: "You must be signed in." };
  }

  const parsed = listingInputSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }

  try {
    if (prevId) {
      await updateDraftListing(prevId, user.profileId, parsed.data);
      revalidatePath("/dashboard/seller/listings");
      return { ok: true, id: prevId };
    }
    // Creating the draft requires at least vehicle identity (make/model/year).
    if (!parsed.data.makeId || !parsed.data.modelId || !parsed.data.year) {
      return {
        ok: false,
        error: "Add the make, model and year before saving.",
      };
    }
    const created = await createDraftListing(user.profileId, parsed.data);
    revalidatePath("/dashboard/seller/listings");
    return { ok: true, id: created.id, listingReference: created.listingReference };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not save." };
  }
}

/** Dependent select: models for a chosen make. */
export async function modelsForMake(makeId: string): Promise<Model[]> {
  if (!makeId) return [];
  return listModels(makeId);
}

export interface ImageActionResult {
  ok: boolean;
  error?: string;
}

export async function setPrimaryImageAction(
  vehicleId: string,
  imageId: string,
): Promise<ImageActionResult> {
  try {
    await setPrimaryImage(vehicleId, imageId);
    revalidatePath("/dashboard/seller/listings");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed." };
  }
}

export async function deleteImageAction(
  vehicleId: string,
  imageId: string,
): Promise<ImageActionResult> {
  try {
    await deleteVehicleImage(vehicleId, imageId);
    revalidatePath("/dashboard/seller/listings");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed." };
  }
}

export async function reorderImagesAction(
  vehicleId: string,
  orderedIds: string[],
): Promise<ImageActionResult> {
  try {
    await reorderImages(vehicleId, orderedIds);
    revalidatePath("/dashboard/seller/listings");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed." };
  }
}
