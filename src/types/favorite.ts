import type { WineSummary } from "@/types/purchase";

export type Music = { title: string; artist: string };

export type WineExtras = {
  music: Music;
  foodPairing: string[];
};

/** A snapshot, so it stays complete if the purchase is deleted. */
export type Favorite = WineExtras & {
  wine: WineSummary;
  /** ISO date. */
  addedAt: string;
};
