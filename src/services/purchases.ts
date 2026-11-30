import { createStoredList } from "@/services/storedValue";
import type { Purchase, WineSummary } from "@/types/purchase";

// TODO: Sync purchases with the backend once there is one.

function isPurchase(value: unknown): value is Purchase {
  const purchase = value as Partial<Purchase> | null;
  return (
    typeof purchase?.id === "string" &&
    typeof purchase.purchasedAt === "string" &&
    typeof purchase.wine?.id === "string" &&
    typeof purchase.wine.name === "string"
  );
}

/** Newest first. */
export const purchasesStore = createStoredList("purchases:v1", isPurchase);

export function getPurchases(): Promise<Purchase[]> {
  return purchasesStore.load();
}

export async function addPurchase(wine: WineSummary): Promise<Purchase> {
  const purchase: Purchase = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    wine,
    purchasedAt: new Date().toISOString(),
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
