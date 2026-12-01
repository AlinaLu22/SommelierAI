import { useStoredValue } from "@/hooks/useStoredValue";
import { favoritesStore, toggleFavorite } from "@/services/favorites";
import type { WineSummary } from "@/types/purchase";
import { reportSaveError } from "@/utils/dialogs";

export function useFavorites() {
  const { value, failed } = useStoredValue(favoritesStore);

  return {
    favorites: value,
    failed,
    refresh: favoritesStore.reload,
    isFavorite: (wineId: string) =>
      value?.some((favorite) => favorite.wine.id === wineId) ?? false,
    toggle: (wine: WineSummary) => {
      toggleFavorite(wine).catch(reportSaveError("Couldn't update Favorites"));
    },
  };
}
