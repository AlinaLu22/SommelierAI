import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import type { WineSummary } from "@/types/purchase";
import type { Wine } from "@/types/wine";

export function toWineSummary(wine: Wine): WineSummary {
  return {
    id: wine.id,
    name: wine.name,
    winery: wine.winery,
    vintage: wine.year,
    color: WINE_TYPE_LABELS[wine.type],
    region: wine.region,
    kosher: wine.isKosher ?? undefined,
    imageUrl: wine.imageUri,
  };
}
