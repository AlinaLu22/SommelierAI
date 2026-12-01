import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import type { WineType } from "@/types/wine";

/**
 * Reads a type code ("rose") or its label ("Rosé"): a `Wine` has the first, a
 * saved `WineSummary` the second.
 */
export function toWineType(value: string | undefined): WineType | undefined {
  const wanted = value?.toLowerCase();
  const entry = Object.entries(WINE_TYPE_LABELS).find(
    ([type, label]) => type === wanted || label.toLowerCase() === wanted,
  );
  return entry?.[0] as WineType | undefined;
}
