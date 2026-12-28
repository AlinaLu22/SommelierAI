import { isCocktailRecipe } from "@/services/cocktails";
import { isFoodPairing } from "@/services/recipes";
import { createStoredList } from "@/services/storedValue";
import { getExtrasForWine } from "@/services/wineExtras";
import type { WineExtras } from "@/types/favorite";
import type { Purchase, WineSummary } from "@/types/purchase";

// TODO: Sync purchases with the backend once there is one.

/** Checks that saved extras are something the screens can show. */
export function isWineExtras(value: unknown): value is WineExtras {
  const extras = value as Partial<WineExtras> | null | undefined;
  return (
    !!extras &&
    (extras.cocktail === null || isCocktailRecipe(extras.cocktail)) &&
    Array.isArray(extras.foodPairing) &&
    extras.foodPairing.every(isFoodPairing)
  );
}

function isPurchase(value: unknown): value is Purchase {
  const purchase = value as Partial<Purchase> | null;
  return (
    typeof purchase?.id === "string" &&
    typeof purchase.purchasedAt === "string" &&
    typeof purchase.wine?.id === "string" &&
    typeof purchase.wine.name === "string"
  );
}

/**
 * Gives purchases saved before extras existed a cocktail and dish, once, and
 * saves them. Returns `undefined` if every purchase already has them.
 */
async function addMissingExtras(data: unknown): Promise<unknown> {
  if (!Array.isArray(data)) return undefined;
  let hasChanges = false;

  const upgraded = await Promise.all(
    data.map(async (item: unknown) => {
      const purchase = item as Partial<Purchase> | null;
      if (!purchase?.wine?.id || isWineExtras(purchase.extras)) return item;
      try {
        const extras = await getExtrasForWine(purchase.wine);
        hasChanges = true;
        return { ...purchase, extras };
      } catch (error) {
        // It is tried again the next time the history is read.
        console.warn("Couldn't pick a recipe for an old purchase", error);
        return item;
      }
    }),
  );
  return hasChanges ? upgraded : undefined;
}

/** Newest first. */
export const purchasesStore = createStoredList("purchases:v1", isPurchase, {
  upgrade: addMissingExtras,
});

export function getPurchases(): Promise<Purchase[]> {
  return purchasesStore.load();
}

/** The IDs of the cocktail and dish saved with earlier purchases of this wine. */
function earlierPicks(purchases: Purchase[], wineId: string): string[] {
  return purchases
    .filter((purchase) => purchase.wine.id === wineId)
    .flatMap(({ extras }) => [
      ...(extras?.cocktail ? [extras.cocktail.id] : []),
      ...(extras?.foodPairing.map((dish) => dish.id) ?? []),
    ]);
}

/**
 * Saves the purchase together with a random cocktail and dish for the wine's
 * style. Buying the same bottle again picks different ones when it can.
 */
export async function addPurchase(wine: WineSummary): Promise<Purchase> {
  const extras = await getExtrasForWine(wine, {
    avoidIds: earlierPicks(await getPurchases(), wine.id),
  }).catch((error: unknown) => {
    // The bottle is saved anyway; the extras are picked on the next read.
    console.warn("Couldn't pick a recipe", error);
    return undefined;
  });
  const purchase: Purchase = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    wine,
    purchasedAt: new Date().toISOString(),
    extras,
  };
  await purchasesStore.update((purchases) => [purchase, ...purchases]);
  return purchase;
}

export async function removePurchase(id: string): Promise<void> {
  await purchasesStore.update((purchases) =>
    purchases.filter((purchase) => purchase.id !== id),
  );
}

/** Puts a removed purchase back in its place in the date order. */
export async function restorePurchase(removed: Purchase): Promise<void> {
  await purchasesStore.update((purchases) => {
    if (purchases.some((purchase) => purchase.id === removed.id)) {
      return purchases;
    }
    const olderIndex = purchases.findIndex(
      (purchase) => purchase.purchasedAt < removed.purchasedAt,
    );
    const index = olderIndex === -1 ? purchases.length : olderIndex;
    return [
      ...purchases.slice(0, index),
      removed,
      ...purchases.slice(index),
    ];
  });
}

export async function clearPurchases(): Promise<void> {
  await purchasesStore.update(() => []);
}
