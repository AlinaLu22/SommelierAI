import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

import { BestPricesSection } from "@/components/wine/BestPricesSection";
import { BottlePhoto } from "@/components/wine/BottlePhoto";
import { RatingSummary } from "@/components/wine/RatingSummary";
import { ReviewsSection } from "@/components/wine/ReviewsSection";
import { TakeBottleBar } from "@/components/wine/TakeBottleBar";
import { WineDescription } from "@/components/wine/WineDescription";
import { WineHeader } from "@/components/wine/WineHeader";
import { colors, spacing } from "@/constants/theme";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useTakeBottle } from "@/hooks/useTakeBottle";
import {
    DEFAULT_WINE_ID,
    fetchReviews,
    fetchShopPrices,
    fetchWine,
    fetchWineDescription,
} from "@/services/wineApi";

export default function OneBottleInfo() {
  // Navigate here with oneBottleInfoHref() from "@/utils/oneBottleInfoHref".
  const { wineId, photoUri } = useLocalSearchParams<{
    wineId?: string;
    photoUri?: string;
  }>();

  // What to request. `photoUri` is only used to identify the wine; the picture
  // shown on this page comes from the response.
  // TODO: With a real API, show empty states instead of using a default wine.
  const lookup = wineId ?? photoUri ?? DEFAULT_WINE_ID;

  const wine = useAsyncData(fetchWine, lookup);
  const description = useAsyncData(fetchWineDescription, lookup);
  const prices = useAsyncData(fetchShopPrices, lookup);
  const reviews = useAsyncData(fetchReviews, lookup);
  const { takeBottle, isSaving } = useTakeBottle();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Bottle info",
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.accent,
        }}
      />
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <BottlePhoto state={wine} />
          <WineHeader state={wine} />
          <RatingSummary state={wine} />
          <WineDescription state={description} />
          <BestPricesSection state={prices} />
          <ReviewsSection state={reviews} />
        </ScrollView>
        <TakeBottleBar
          disabled={wine.status !== "loaded" || isSaving}
          onPress={() => {
            if (wine.status === "loaded") takeBottle(wine.data);
          }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
});
