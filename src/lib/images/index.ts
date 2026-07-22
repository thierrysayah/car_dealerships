import { CloudinaryProvider, isCloudinaryConfigured } from "./cloudinary";
import { SupabaseStorageProvider } from "./supabase-storage";
import type { ImageStorage } from "./types";

export * from "./types";

/*
  Image-store registry. Uses Cloudinary when its env vars are present, otherwise
  falls back to Supabase Storage — so uploads work in development with zero extra
  credentials, and switch to Cloudinary in production by setting CLOUDINARY_*.
*/

let cached: ImageStorage | null = null;

export function getImageStorage(): ImageStorage {
  if (cached) return cached;
  cached = isCloudinaryConfigured()
    ? new CloudinaryProvider()
    : new SupabaseStorageProvider();
  return cached;
}
