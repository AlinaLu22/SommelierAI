import type { Sweetness, TasteDraft } from "@/types/search";
import type { WineType } from "@/types/wine";

export const MAX_DESCRIPTION_LENGTH = 300;

export const COLOR_OPTIONS: WineType[] = ["red", "white", "rose", "sparkling"];

export const SWEETNESS_OPTIONS: Sweetness[] = ["dry", "off-dry", "sweet"];

export const SWEETNESS_LABELS: Record<Sweetness, string> = {
  dry: "Dry",
  "off-dry": "Off-dry",
  sweet: "Sweet",
};

export const EMPTY_TASTE: TasteDraft = {
  text: "",
  colors: [],
  sweetness: [],
  kosherOnly: false,
};
