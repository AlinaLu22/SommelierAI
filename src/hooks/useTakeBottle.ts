import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Alert } from "react-native";

import { addPurchase } from "@/services/purchases";
import type { Wine } from "@/types/wine";
import { toWineSummary } from "@/utils/toWineSummary";

/** Saves a purchase and opens "Your bottle". Ignores repeated taps. */
export function useTakeBottle() {
  const [isSaving, setIsSaving] = useState(false);
  // A ref blocks a second tap that arrives before the button re-renders.
  const isLocked = useRef(false);

  const unlock = useCallback(() => {
    isLocked.current = false;
    setIsSaving(false);
  }, []);

  // Stay locked until the screen is left, so it can be used again on return.
  useFocusEffect(useCallback(() => unlock, [unlock]));

  async function takeBottle(wine: Wine) {
    if (isLocked.current) return;
    isLocked.current = true;
    setIsSaving(true);

    try {
      await addPurchase(toWineSummary(wine));
      router.push({
        pathname: "/pages/YourBottle",
        params: { wineId: wine.id },
      });
    } catch (error) {
      console.warn("Failed to save purchase", error);
      Alert.alert("Couldn't save your bottle", "Please try again.");
      unlock();
    }
  }

  return { takeBottle, isSaving };
}
