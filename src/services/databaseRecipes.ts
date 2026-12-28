/** Serves recipes from the bundled database, and the hand-written ones for wines it doesn't cover. */
import { mockRecipeProvider } from "@/mocks/recipesMock";
import { findDatabaseDish, pickDishForGroup } from "@/services/recipeDatabase";
import type { PairingOptions, RecipeProvider } from "@/services/recipes";
import type { WineSummary } from "@/types/purchase";
import type { FoodPairing } from "@/types/recipe";
import { toWineGroup } from "@/utils/wineGroup";

export const databaseRecipeProvider: RecipeProvider = {
  async getFoodPairingForWine(
    wine: WineSummary,
    options: PairingOptions = {},
  ): Promise<FoodPairing[]> {
    const group = toWineGroup(wine);
    const dish = group ? pickDishForGroup(group, options.avoidIds) : undefined;
    // One dish per bottle for now. Sparkling wines have no group yet.
    if (dish) return [dish];
    return mockRecipeProvider.getFoodPairingForWine(wine);
  },

  async getRecipe(recipeId) {
    // Recipes saved before the database existed still open from the hand-written set.
    return findDatabaseDish(recipeId) ?? mockRecipeProvider.getRecipe(recipeId);
  },
};
