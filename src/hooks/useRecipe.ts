import { useLoader } from "@/hooks/useLoader";
import { useStoredValue } from "@/hooks/useStoredValue";
import { loadRecipe, recipeCacheStore } from "@/services/recipes";
import type { Loadable } from "@/types/loadable";
import type { DishRecipe } from "@/types/recipe";

/**
 * A recipe opened before comes straight from the cache. `isLoading` is only
 * `true` while the provider is being asked.
 */
export function useRecipe(recipeId: string): Loadable<DishRecipe> {
  const cache = useStoredValue(recipeCacheStore);
  const cached = cache.value?.[recipeId];
  const isCacheRead = cache.value !== undefined || cache.failed;
  const loaded = useLoader(
    recipeId && isCacheRead && !cached ? recipeId : undefined,
    loadRecipe,
  );

  if (cached) return { ...loaded, data: cached, isLoading: false };
  if (!recipeId) return { ...loaded, data: null };
  return loaded;
}
