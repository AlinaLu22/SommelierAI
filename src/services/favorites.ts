import AsyncStorage from "@react-native-async-storage/async-storage";

import { mockWine } from "@/mocks/wineMock";
import { getCocktailForWine, isCocktailRecipe } from "@/services/cocktails";
import { getPurchases, isWineExtras } from "@/services/purchases";
import { isFoodPairing, recipeProvider } from "@/services/recipes";
import { createStoredList } from "@/services/storedValue";
import { getExtrasForWine } from "@/services/wineExtras";
import type { Favorite } from "@/types/favorite";
import type { WineSummary } from "@/types/purchase";
import { toWineSummary } from "@/utils/toWineSummary";

// TODO: Sync favorites with the backend once there is one.

function isDishList(value: unknown): boolean {
  return Array.isArray(value) && value.every(isFoodPairing);
}

function isFavoriteEntry(value: unknown): value is Favorite {
  const favorite = value as Partial<Favorite> | null;
  return (
    typeof favorite?.wine?.id === "string" &&
    typeof favorite.wine.name === "string" &&
    typeof favorite.addedAt === "string" &&
    (favorite.cocktail === null || isCocktailRecipe(favorite.cocktail)) &&
    isDishList(favorite.foodPairing)
  );
}

async function createFavorite(wine: WineSummary): Promise<Favorite> {
  // A bought wine keeps the cocktail and dish that were saved with it.
  const bought = (await getPurchases().catch(() => [])).find(
    (purchase) => purchase.wine.id === wine.id,
  );
  const extras = isWineExtras(bought?.extras)
    ? bought.extras
    : await getExtrasForWine(wine);
  return { wine, ...extras, addedAt: new Date().toISOString() };
}

/**
 * An older saved favorite. It may have `music` instead of a cocktail, and food
 * pairing as a list of dish names.
 */
type SavedEntry = {
  wine?: Partial<WineSummary>;
  cocktail?: unknown;
  foodPairing?: unknown;
  music?: unknown;
};

/** Returns the favorite in today's shape, or `undefined` if it already is. */
async function upgradeFavorite(
  entry: SavedEntry,
): Promise<SavedEntry | undefined> {
  const { id, color } = entry.wine ?? {};
  if (typeof id !== "string") return undefined;

  const hasCocktail =
    !("music" in entry) &&
    (entry.cocktail === null || isCocktailRecipe(entry.cocktail));
  const hasDishes = isDishList(entry.foodPairing);
  if (hasCocktail && hasDishes) return undefined;

  const wine = {
    ...entry.wine,
    id,
    color: typeof color === "string" ? color : "",
  } as WineSummary;
  const result: SavedEntry = {
    ...entry,
    cocktail: isCocktailRecipe(entry.cocktail)
      ? entry.cocktail
      : getCocktailForWine(wine),
    foodPairing: hasDishes
      ? entry.foodPairing
      : await recipeProvider.getFoodPairingForWine(wine),
  };
  delete result.music;
  return result;
}

/** Returns `undefined` if every favorite is already up to date. */
async function upgradeFavorites(data: unknown): Promise<unknown> {
  if (!Array.isArray(data)) return undefined;
  let hasChanges = false;

  const upgraded = await Promise.all(
    data.map(async (item: unknown) => {
      const result = item
        ? await upgradeFavorite(item as SavedEntry)
        : undefined;
      if (result) hasChanges = true;
      return result ?? item;
    }),
  );

  return hasChanges ? upgraded : undefined;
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
  { migrate: migrateFromIds, upgrade: upgradeFavorites },
);

export function getFavorites(): Promise<Favorite[]> {
  return favoritesStore.load();
}

export async function clearFavorites(): Promise<void> {
  await favoritesStore.update(() => []);
}

export async function isFavorite(wineId: string): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some((favorite) => favorite.wine.id === wineId);
}

const togglesInProgress = new Map<string, Promise<boolean>>();

/** Resolves with `true` if the wine is a favorite afterwards. */
export function toggleFavorite(wine: WineSummary): Promise<boolean> {
  // Adding takes a moment, and a second tap meanwhile must not undo the first.
  let toggle = togglesInProgress.get(wine.id);
  if (!toggle) {
    toggle = applyToggle(wine).finally(() => {
      togglesInProgress.delete(wine.id);
    });
    togglesInProgress.set(wine.id, toggle);
  }
  return toggle;
}

async function applyToggle(wine: WineSummary): Promise<boolean> {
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
