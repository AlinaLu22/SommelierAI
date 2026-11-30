import { useStoredValue } from "@/hooks/useStoredValue";
import { recentSearchesStore, saveRecentSearch } from "@/services/search";

export function useRecentSearches() {
  const { value } = useStoredValue(recentSearchesStore);

  return {
    recent: value ?? [],
    add: (text: string) => {
      // Losing a recent search isn't worth interrupting the user for.
      saveRecentSearch(text).catch((error: unknown) => {
        console.warn("Failed to save recent search", error);
      });
    },
  };
}
