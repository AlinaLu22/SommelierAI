/**
 * All food pairing and recipe data comes through here, so the mock can be
 * replaced by the backend in one line.
 */
import { databaseRecipeProvider } from "@/services/databaseRecipes";
import { createStoredValue } from "@/services/storedValue";
import type { WineSummary } from "@/types/purchase";
import type { DishRecipe, FoodPairing } from "@/types/recipe";

export type PairingOptions = {
  /** Dish IDs not to pick again, e.g. the one saved with the last purchase. */
  avoidIds?: readonly string[];
};

export interface RecipeProvider {
  getFoodPairingForWine(
    wine: WineSummary,
    options?: PairingOptions,
  ): Promise<FoodPairing[]>;
  getRecipe(recipeId: string): Promise<DishRecipe | null>;
}

export const recipeProvider: RecipeProvider = databaseRecipeProvider;

/** Checks that saved data is a dish the screens can show. */
export function isFoodPairing(value: unknown): value is FoodPairing {
  const pairing = value as Partial<FoodPairing> | null;
  return (
    typeof pairing?.id === "string" &&
    typeof pairing.dish === "string" &&
    typeof pairing.category === "string" &&
    typeof pairing.note === "string"
  );
}

function isDishRecipe(value: unknown): value is DishRecipe {
  const recipe = value as Partial<DishRecipe> | null;
  return (
    typeof recipe?.id === "string" &&
    typeof recipe.title === "string" &&
    typeof recipe.category === "string" &&
    typeof recipe.pairingNote === "string" &&
    typeof recipe.kashrut === "string" &&
    typeof recipe.minutes === "number" &&
    typeof recipe.difficulty === "string" &&
    typeof recipe.servings === "number" &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.every(
      (item) =>
        typeof item?.name === "string" && typeof item.amount === "string",
    ) &&
    Array.isArray(recipe.steps) &&
    recipe.steps.every((step) => typeof step === "string") &&
    typeof recipe.source?.name === "string"
  );
}

/** Recipes that have been opened, by ID. */
export const recipeCacheStore = createStoredValue<Record<string, DishRecipe>>({
  key: "recipes:cache:v1",
  fallback: {},
  parse: (data) =>
    Object.fromEntries(
      Object.entries((data ?? {}) as Record<string, unknown>).filter(
        (entry): entry is [string, DishRecipe] => isDishRecipe(entry[1]),
      ),
    ),
});

/** From the cache if the recipe was opened before, otherwise the provider. */
export async function loadRecipe(recipeId: string): Promise<DishRecipe | null> {
  // An unreadable cache only means asking the provider again.
  const cache = await recipeCacheStore.load().catch(() => undefined);
  if (cache?.[recipeId]) return cache[recipeId];

  const recipe = await recipeProvider.getRecipe(recipeId);
  if (recipe) {
    await recipeCacheStore
      .update((saved) => ({ ...saved, [recipeId]: recipe }))
      .catch((error: unknown) => {
        console.warn("Couldn't cache the recipe", error);
      });
  }
  return recipe;
}
