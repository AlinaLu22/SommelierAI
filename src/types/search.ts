import type { WineType } from "@/types/wine";

export type Sweetness = "dry" | "off-dry" | "sweet";

export type TasteProfile = {
  text: string;
  colors: WineType[];
  sweetness: Sweetness[];
  kosherOnly: boolean;
  /** ISO date. */
  updatedAt: string;
};

/** The editable part of a taste profile. */
export type TasteDraft = Omit<TasteProfile, "updatedAt">;

export type SearchRequest = {
  source: "profile" | "oneOff";
  text: string;
  useProfile: boolean;
};
