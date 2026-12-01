import { getCocktailForWine } from "@/services/cocktails";
import { recipeProvider } from "@/services/recipes";
import type { WineExtras } from "@/types/favorite";
import type { WineSummary } from "@/types/purchase";

export async function getExtrasForWine(wine: WineSummary): Promise<WineExtras> {
  return {
    cocktail: getCocktailForWine(wine),
    foodPairing: await recipeProvider.getFoodPairingForWine(wine),
  };
}
