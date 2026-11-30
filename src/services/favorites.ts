import AsyncStorage from "@react-native-async-storage/async-storage";

import { mockWine } from "@/mocks/wineMock";
import { getPurchases } from "@/services/purchases";
import { createStoredList } from "@/services/storedValue";
import { fetchWineExtras } from "@/services/wineExtras";
import type { Favorite } from "@/types/favorite";
import type { WineSummary } from "@/types/purchase";
import { toWineSummary } from "@/utils/toWineSummary";

// TODO: Sync favorites with the backend once there is one.

function isFavoriteEntry(value: unknown): value is Favorite {
  const favorite = value as Partial<Favorite> | null;
  return (
    typeof favorite?.wine?.id === "string" &&
    typeof favorite.wine.name === "string" &&
    typeof favorite.addedAt === "string" &&
    typeof favorite.music?.title === "string" &&
    Array.isArray(favorite.foodPairing)
  );
}

async function createFavorite(wine: WineSummary): Promise<Favorite> {
  const extras = await fetchWineExtras(wine.id);
  return { wine, ...extras, addedAt: new Date().toISOString() };
}

/** The first version saved only wine IDs. Turns those into snapshots. */
async function migrateFromIds(): Promise<Favorite[]> {
  const raw = await AsyncStorage.getItem("favorites:v1");
  const ids: unknown = raw === null ? [] : JSON.parse(raw);
  if (!Array.isArray(ids)) return [];

  const purchases = await getPurchases();
  const wines = ids.reverse().flatMap((id: unknown) => {
    const bought = purchases.find((purchase) => purchase.wine.id === id)?.wine;
    if (bought) return [bought];
    return id === mockWine.id ? [toWineSummary(mockWine)] : [];
  });
  return Promise.all(wines.map(createFavorite));
}

/** Newest first. */
export const favoritesStore = createStoredList(
  "favorites:v2",
  isFavoriteEntry,
  migrateFromIds,
);

export function getFavorites(): Promise<Favorite[]> {
  return favoritesStore.load();
}

export async function isFavorite(wineId: string): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some((favorite) => favorite.wine.id === wineId);
}

/** Resolves with `true` if the wine is a favorite afterwards. */
export async function toggleFavorite(wine: WineSummary): Promise<boolean> {
  // Prepared first, because the update itself has to be synchronous. Removing
  // needs no extras, so it also works if they can't be fetched.
  const added = (await isFavorite(wine.id))
    ? undefined
    : await createFavorite(wine);
  const favorites = await favoritesStore.update((current) => {
    if (current.some((favorite) => favorite.wine.id === wine.id)) {
      return current.filter((favorite) => favorite.wine.id !== wine.id);
    }
    return added ? [added, ...current] : current;
  });
  return favorites.some((favorite) => favorite.wine.id === wine.id);
}
