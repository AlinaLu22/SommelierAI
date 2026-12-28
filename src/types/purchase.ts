import type { WineExtras } from "@/types/favorite";
import type { WineSweetness } from "@/types/wine";

/** The parts of a wine that are saved with a purchase. */
export type WineSummary = {
  id: string;
  name: string;
  winery: string;
  vintage?: number;
  color: string;
  sweetness?: WineSweetness;
  region?: string;
  kosher?: boolean;
  imageUrl?: string;
};

export type Purchase = {
  id: string;
  wine: WineSummary;
  /** ISO date. */
  purchasedAt: string;
  /**
   * The cocktail and dish picked for this bottle when it was bought, so the
   * history keeps them. Missing on purchases saved before this existed.
   */
  extras?: WineExtras;
};
