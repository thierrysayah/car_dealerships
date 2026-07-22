import { randomUUID } from "node:crypto";
import { createServiceSupabase } from "@/lib/supabase/server";
import type { ImageStorage, StoredImage, UploadFile } from "./types";

/*
  Development / default image store, backed by Supabase Storage (already available
  in the project). Public bucket -> shareable image URLs. Uploads run server-side
  with the service role, so no storage secret touches the browser.
*/

const BUCKET = "vehicle-images";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export class SupabaseStorageProvider implements ImageStorage {
  readonly name = "supabase";

  async upload(file: UploadFile, opts: { folder: string }): Promise<StoredImage> {
    const service = createServiceSupabase();
    if (!service) throw new Error("Storage is not configured.");

    const ext = EXT[file.contentType] ?? "bin";
    const path = `${opts.folder}/${randomUUID()}.${ext}`;

    const { error } = await service.storage
      .from(BUCKET)
      .upload(path, Buffer.from(file.bytes), {
        contentType: file.contentType,
        upsert: false,
      });
    if (error) throw new Error(`Upload failed: ${error.message}`);

    const { data } = service.storage.from(BUCKET).getPublicUrl(path);

    return {
      publicId: path,
      url: data.publicUrl,
      thumbnailUrl: data.publicUrl,
      width: null,
      height: null,
      format: ext,
      bytes: file.bytes.byteLength,
    };
  }

  async remove(publicId: string): Promise<void> {
    const service = createServiceSupabase();
    if (!service) return;
    await service.storage.from(BUCKET).remove([publicId]);
  }
}
