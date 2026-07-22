import { NextResponse } from "next/server";
import { addVehicleImage } from "@/features/vehicles/image-service";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/images";

/*
  Vehicle-image upload (spec §19). Validates type/size, then hands the bytes to the
  configured image store via the ownership-checked service. No provider secrets are
  ever exposed to the browser.
*/

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const vehicleId = String(form.get("vehicleId") ?? "");
    const file = form.get("file");

    if (!vehicleId || !(file instanceof File)) {
      return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
      return NextResponse.json(
        { error: "Unsupported file type. Use JPG, PNG, WebP or AVIF." },
        { status: 400 },
      );
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image is too large (max 10 MB)." },
        { status: 400 },
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const image = await addVehicleImage(vehicleId, {
      bytes,
      contentType: file.type,
      filename: file.name,
    });
    return NextResponse.json({ image });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed." },
      { status: 400 },
    );
  }
}
