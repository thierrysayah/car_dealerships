/* Client-safe image types/constants (no server-only imports). */

export const DEFAULT_IMAGE_LIMIT = 20;

export interface VehicleImageRecord {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  isPrimary: boolean;
  displayOrder: number;
}
