import { getCocktailForWine } from "@/services/cocktails";
import { recipeProvider } from "@/services/recipes";
import type { WineExtras } from "@/types/favorite";
import type { WineSummary } from "@/types/purchase";

export type ExtrasOptions = {
  /** Dish and cocktail IDs picked for this wine before, so a new pick differs. */
  avoidIds?: readonly string[];
};

/** A random cocktail and dish for the wine's style. */
export async function getExtrasForWine(
  wine: WineSummary,
  options: ExtrasOptions = {},
): Promise<WineExtras> {
  return {
    cocktail: getCocktailForWine(wine, options),
    foodPairing: await recipeProvider.getFoodPairingForWine(wine, options),
  };
}
