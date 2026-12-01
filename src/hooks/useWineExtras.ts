import { useFavorites } from "@/hooks/useFavorites";
import { useLoader } from "@/hooks/useLoader";
import { usePurchases } from "@/hooks/usePurchases";
import { getExtrasForWine } from "@/services/wineExtras";
import type { WineExtras } from "@/types/favorite";
import type { Loadable } from "@/types/loadable";
import type { WineSummary } from "@/types/purchase";

export type WineWithExtras = WineExtras & { wine: WineSummary };

/** The key is the whole wine, so one stable function can load any wine. */
async function loadExtras(wineJson: string): Promise<WineWithExtras> {
  const wine = JSON.parse(wineJson) as WineSummary;
  return { ...(await getExtrasForWine(wine)), wine };
}

/**
 * A favorite shows its saved extras. Otherwise the wine saved with a purchase
 * gets the ones it would be saved with. `data` is `null` for a wine that is in
 * neither list.
 */
export function useWineExtras(wineId: string): Loadable<WineWithExtras> {
  const {
    favorites,
    failed: favoritesFailed,
    refresh: refreshFavorites,
  } = useFavorites();
  const {
    purchases,
    failed: purchasesFailed,
    refresh: refreshPurchases,
  } = usePurchases();
  const favorite = favorites?.find((item) => item.wine.id === wineId);
  const bought = purchases?.find((item) => item.wine.id === wineId)?.wine;
  const loaded = useLoader(
    favorites && !favorite && bought ? JSON.stringify(bought) : undefined,
    loadExtras,
  );

  if (favorite) return { ...loaded, data: favorite, isLoading: false };

  if (favoritesFailed || purchasesFailed) {
    return {
      isLoading: false,
      error: new Error("Couldn't read the saved wines"),
      retry: () => {
        Promise.all([refreshFavorites(), refreshPurchases()]).catch(
          (error: unknown) => console.warn("Retry failed", error),
        );
      },
    };
  }
  if (!favorites || !purchases) return { ...loaded, isLoading: true };
  if (!bought) return { ...loaded, data: null, isLoading: false };
  return loaded;
}
