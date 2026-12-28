import { mockCocktails } from "@/mocks/cocktailsMock";
import { pickCocktailForGroup } from "@/services/recipeDatabase";
import type { CocktailRecipe } from "@/types/cocktail";
import type { WineSweetness } from "@/types/wine";
import { toWineGroup } from "@/utils/wineGroup";
import { toWineType } from "@/utils/wineType";

// TODO: Get the recipe from the backend once there is one.

type WineLike = {
  id: string;
  /** A `Wine` has the type code... */
  type?: string;
  /** ...and a saved `WineSummary` has its label, e.g. "Rosé". */
  color?: string;
  sweetness?: WineSweetness;
};

/** FNV-1a: the same text always gives the same number. */
function hash(text: string): number {
  let result = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    result = Math.imul(result ^ text.charCodeAt(index), 0x01000193);
  }
  return result >>> 0;
}

/**
 * A random cocktail for this style of wine from the recipe database. Wines the
 * database doesn't cover (sparkling) get one of the hand-written cocktails,
 * always the same for the same wine. `null` if the type is unknown.
 */
export function getCocktailForWine(
  wine: WineLike,
  options: { avoidIds?: readonly string[] } = {},
): CocktailRecipe | null {
  const group = toWineGroup(wine);
  if (group) {
    const picked = pickCocktailForGroup(group, options.avoidIds);
    if (picked) return picked;
  }
  const type = toWineType(wine.type ?? wine.color);
  const recipes = mockCocktails.filter((recipe) => recipe.wineType === type);
  return recipes[hash(wine.id) % recipes.length] ?? null;
}

/** Checks that saved data is a recipe the screens can show. */
export function isCocktailRecipe(value: unknown): value is CocktailRecipe {
  const recipe = value as Partial<CocktailRecipe> | null;
  const texts = [
    recipe?.id,
    recipe?.name,
    recipe?.wineType,
    recipe?.description,
    recipe?.glass,
    recipe?.difficulty,
    recipe?.servings,
  ];
  return (
    texts.every((text) => typeof text === "string") &&
    typeof recipe?.minutes === "number" &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.every(
      (item) =>
        typeof item?.name === "string" && typeof item.amount === "string",
    ) &&
    Array.isArray(recipe.steps) &&
    recipe.steps.every((step) => typeof step === "string")
  );
}
