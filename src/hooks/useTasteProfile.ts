import { useStoredValue } from "@/hooks/useStoredValue";
import { saveTasteProfile, tasteProfileStore } from "@/services/search";
import type { TasteDraft } from "@/types/search";
import { reportSaveError } from "@/utils/dialogs";

export function useTasteProfile() {
  const { value, failed } = useStoredValue(tasteProfileStore);

  return {
    /** `undefined` while loading, `null` if nothing is saved yet. */
    profile: value,
    failed,
    refresh: tasteProfileStore.reload,
    /** Resolves with `true` if the taste was saved. */
    save: (draft: TasteDraft) =>
      saveTasteProfile(draft).then(
        () => true,
        (error: unknown) => {
          reportSaveError("Couldn't save your taste")(error);
          return false;
        },
      ),
  };
}
