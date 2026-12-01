import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DishCard } from "@/components/extras/DishCard";
import { ExtraScreen } from "@/components/extras/ExtraScreen";
import { StateCard } from "@/components/extras/StateCard";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { Snackbar } from "@/components/ui/Snackbar";
import { colors } from "@/constants/theme";
import { useFoodPairing } from "@/hooks/useFoodPairing";
import type { FoodPairing } from "@/types/recipe";

export default function FoodPairingScreen() {
  const { wineId = "" } = useLocalSearchParams<{ wineId?: string }>();
  const { data, wine, error, retry } = useFoodPairing(wineId);
  // Increases with each tap, so the message's timer starts again. 0 hides it.
  const [soonTap, setSoonTap] = useState(0);

  function open({ recipeId }: FoodPairing) {
    if (!recipeId) {
      setSoonTap((count) => count + 1);
      return;
    }
    router.push({
      pathname: "/pages/DishRecipe",
      params: { wineId, recipeId },
    });
  }

  return (
    <View style={styles.screen}>
      <ExtraScreen title="Food pairing">
        {wine ? (
          <Text style={styles.wine}>
            For: {[wine.name, wine.vintage].filter(Boolean).join(" ")}
          </Text>
        ) : null}

        {data?.length ? (
          data.map((pairing) => (
            <DishCard
              key={pairing.id}
              pairing={pairing}
              onPress={() => open(pairing)}
            />
          ))
        ) : error ? (
          <StateCard message="Couldn't load dishes." onRetry={retry} />
        ) : data ? (
          <StateCard message="No food ideas for this wine yet." />
        ) : data === null ? (
          <StateCard message="This bottle isn’t in your Favorites or purchase history." />
        ) : (
          // One skeleton per dish that is expected.
          [1, 2, 3].map((card) => (
            <LoadingCard key={card} failed={false} failedMessage="" />
          ))
        )}
      </ExtraScreen>
      {soonTap > 0 ? (
        <Snackbar
          key={soonTap}
          message="Recipe coming soon."
          onDismiss={() => setSoonTap(0)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  wine: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
