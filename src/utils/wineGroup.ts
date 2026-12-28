import type { WineGroup } from "@/types/recipe";
import type { WineSweetness } from "@/types/wine";
import { toWineType } from "@/utils/wineType";

type WineLike = {
  /** A `Wine` has the type code... */
  type?: string;
  /** ...and a saved `WineSummary` has its label, e.g. "Rosé". */
  color?: string;
  sweetness?: WineSweetness;
};

/**
 * The recipe group of a wine: its colour (white, red or rosé) and how sweet it
 * is. Sparkling wines (and wines of unknown colour) have no group; the
 * project doesn't cover them yet.
 */
export function toWineGroup(wine: WineLike): WineGroup | null {
  const type = toWineType(wine.type ?? wine.color);
  if (type === undefined || type === "sparkling") return null;
  const colour = type === "red" ? "red" : type === "rose" ? "rose" : "white";
  // No sweetness on record: most table wines are dry.
  return `${colour}-${wine.sweetness ?? "dry"}`;
}
