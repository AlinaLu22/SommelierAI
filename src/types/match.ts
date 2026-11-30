import type { Wine } from "@/types/wine";

export type ShelfPhoto = {
  uri: string;
};

/** Where a bottle is in the photo, as fractions (0–1) of its width and height. */
export type BoundingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * A wine found on a shelf. The model should map its fields to `Wine`:
 * imageUrl → imageUri, ratingsCount → ratingCount, color → type.
 */
export type WineMatch = Wine & {
  shortDescription?: string;
  /** Higher is better. */
  matchScore: number;
  bbox?: BoundingBox;
};
