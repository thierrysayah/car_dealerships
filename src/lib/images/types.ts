/*
  Provider-independent image storage (spec §19). Vehicle-image logic depends only
  on this interface, so the concrete store (Supabase Storage for dev, Cloudinary
  for production) is swappable. Secrets never reach the browser — uploads are
  performed server-side by the adapter.
*/

export interface UploadFile {
  bytes: Uint8Array;
  contentType: string;
  filename: string;
}

export interface StoredImage {
  /** Provider handle used for deletion (Cloudinary public_id / storage path). */
  publicId: string;
  url: string;
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
  format: string | null;
  bytes: number | null;
}

export interface ImageStorage {
  readonly name: string;
  upload(file: UploadFile, opts: { folder: string }): Promise<StoredImage>;
  remove(publicId: string): Promise<void>;
}

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB per image
