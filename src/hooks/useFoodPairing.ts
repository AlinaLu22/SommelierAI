import { useWineExtras } from "@/hooks/useWineExtras";
import type { Loadable } from "@/types/loadable";
import type { WineSummary } from "@/types/purchase";
import type { FoodPairing } from "@/types/recipe";

/** The dishes for a wine, and the wine they are for. */
export function useFoodPairing(
  wineId: string,
): Loadable<FoodPairing[]> & { wine?: WineSummary } {
  const { data, isLoading, error, retry } = useWineExtras(wineId);

  return {
    data: data ? data.foodPairing : data,
    wine: data?.wine,
    isLoading,
    error,
    retry,
  };
}
