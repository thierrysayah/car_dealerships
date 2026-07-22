import { createHash } from "node:crypto";
import type { ImageStorage, StoredImage, UploadFile } from "./types";

/*
  Cloudinary image store (production). Implemented over the REST upload API with a
  signed request (no SDK dependency). The API secret stays server-side; only signed
  requests leave the server. Activates when the CLOUDINARY_* env vars are set.
*/

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured.");
  }
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

/** thumbnail via URL transformation inserted after /upload/. */
function thumbUrl(secureUrl: string): string {
  return secureUrl.replace("/upload/", "/upload/c_fill,w_480,q_auto,f_auto/");
}

export class CloudinaryProvider implements ImageStorage {
  readonly name = "cloudinary";

  async upload(file: UploadFile, opts: { folder: string }): Promise<StoredImage> {
    const { cloudName, apiKey, apiSecret } = config();
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `vehicles/${opts.folder}`;

    // Signature: sha1 of alphabetically-sorted signed params + api_secret.
    const toSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = createHash("sha1").update(toSign + apiSecret).digest("hex");

    const form = new FormData();
    form.append(
      "file",
      new Blob([file.bytes as unknown as BlobPart], { type: file.contentType }),
      file.filename,
    );
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("folder", folder);
    form.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: form },
    );
    if (!res.ok) {
      throw new Error(`Cloudinary upload failed (${res.status}).`);
    }
    const data = (await res.json()) as {
      public_id: string;
      secure_url: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    };

    return {
      publicId: data.public_id,
      url: data.secure_url,
      thumbnailUrl: thumbUrl(data.secure_url),
      width: data.width,
      height: data.height,
      format: data.format,
      bytes: data.bytes,
    };
  }

  async remove(publicId: string): Promise<void> {
    const { cloudName, apiKey, apiSecret } = config();
    const timestamp = Math.floor(Date.now() / 1000);
    const toSign = `public_id=${publicId}&timestamp=${timestamp}`;
    const signature = createHash("sha1").update(toSign + apiSecret).digest("hex");

    const form = new FormData();
    form.append("public_id", publicId);
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("signature", signature);

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body: form,
    });
  }
}
