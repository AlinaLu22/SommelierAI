import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { usePurchases } from "@/hooks/usePurchases";
import { useTasteProfile } from "@/hooks/useTasteProfile";

/** Everything the profile page shows, re-read whenever it gets focus. */
export function useProfile() {
  const { user, isLoading, refresh: refreshUser } = useAuth();
  const { purchases, refresh: refreshPurchases } = usePurchases();
  const { favorites, refresh: refreshFavorites } = useFavorites();
  const { profile: taste, refresh: refreshTaste } = useTasteProfile();

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        refreshUser(),
        refreshPurchases(),
        refreshFavorites(),
        refreshTaste(),
      ]).catch((error: unknown) => {
        console.warn("Failed to refresh the profile", error);
      });
    }, [refreshUser, refreshPurchases, refreshFavorites, refreshTaste]),
  );

  return {
    user,
    isLoading,
    /** `undefined` while loading. */
    bottleCount: purchases?.length,
    favoriteCount: favorites?.length,
    taste,
  };
}
