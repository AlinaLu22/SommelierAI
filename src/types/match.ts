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

export type ScanStatus = "recognized" | "uncertain" | "not_recognized";

/** A wine found in the database for a bottle on the photo. */
export type ScannedWine = Wine & {
  criticPoints?: number;
  /** Which database it came from. */
  source: string;
};

export type ScannedBottle = {
  /** The number shown on the photo. */
  index: number;
  bbox: BoundingBox;
  status: ScanStatus;
  /** 0–1. */
  confidence: number;
  /** What was read from the label. */
  labelText: string;
  wine?: ScannedWine;
  /**
   * Set for a bottle that was not recognized: its place in the service's
   * database of unrecognized bottles, used to name it.
   */
  unrecognizedId?: number;
};

/** The same wine may stand on the shelf several times. */
export type ShelfWine = {
  wine: ScannedWine;
  status: Exclude<ScanStatus, "not_recognized">;
  confidence: number;
  bottleNumbers: number[];
};

export type ShelfScan = {
  bottles: ScannedBottle[];
  /** Bottles left out because their row was too long. */
  skippedBottles: number;
  /** Things to fix with another photo, e.g. "The photo is small". */
  warnings: string[];
  /** One entry per different wine, surest first. */
  wines: ShelfWine[];
};
