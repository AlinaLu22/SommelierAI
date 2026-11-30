/** The parts of a wine that are saved with a purchase. */
export type WineSummary = {
  id: string;
  name: string;
  winery: string;
  vintage?: number;
  color: string;
  region?: string;
  kosher?: boolean;
  imageUrl?: string;
};

export type Purchase = {
  id: string;
  wine: WineSummary;
  /** ISO date. */
  purchasedAt: string;
};
