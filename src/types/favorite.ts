import type { CocktailRecipe } from "@/types/cocktail";
import type { WineSummary } from "@/types/purchase";
import type { FoodPairing } from "@/types/recipe";

export type WineExtras = {
  /** `null` if there is none for this type of wine. */
  cocktail: CocktailRecipe | null;
  /** Recipes aren't saved here; they are loaded by `recipeId`. */
  foodPairing: FoodPairing[];
};

/** A snapshot, so it stays complete if the purchase is deleted. */
export type Favorite = WineExtras & {
  wine: WineSummary;
  /** ISO date. */
  addedAt: string;
};
