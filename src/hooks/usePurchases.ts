import { useStoredValue } from "@/hooks/useStoredValue";
import {
  clearPurchases,
  purchasesStore,
  removePurchase,
  restorePurchase,
} from "@/services/purchases";
import type { Purchase } from "@/types/purchase";
import { reportSaveError } from "@/utils/dialogs";

export function usePurchases() {
  const { value, failed } = useStoredValue(purchasesStore);

  return {
    purchases: value,
    failed,
    refresh: purchasesStore.reload,
    /** Resolves with `true` if the purchase was removed. */
    remove: (purchase: Purchase) =>
      removePurchase(purchase.id).then(
        () => true,
        (error: unknown) => {
          reportSaveError("Couldn't remove the bottle")(error);
          return false;
        },
      ),
    restore: (purchase: Purchase) => {
      restorePurchase(purchase).catch(
        reportSaveError("Couldn't restore the bottle"),
      );
    },
    clear: () => {
      clearPurchases().catch(reportSaveError("Couldn't clear your history"));
    },
  };
}
