import { router, Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmationCard } from "@/components/purchase/ConfirmationCard";
import { ExtrasSection } from "@/components/purchase/ExtrasSection";
import { NoPurchases } from "@/components/purchase/NoPurchases";
import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { screenHeaderOptions } from "@/constants/header";
import { colors, spacing } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";
import { usePurchases } from "@/hooks/usePurchases";

export default function YourBottle() {
  const insets = useSafeAreaInsets();
  const { wineId } = useLocalSearchParams<{ wineId?: string }>();
  const { purchases, failed } = usePurchases();
  const { isFavorite, toggle } = useFavorites();

  // The list is newest first. Without a wine ID, show the latest purchase.
  const purchase = wineId
    ? purchases?.find((item) => item.wine.id === wineId)
    : purchases?.[0];

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Your bottle")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {purchase ? (
          <>
            <ConfirmationCard purchase={purchase} />
            <AppButton
              variant="secondary"
              icon={isFavorite(purchase.wine.id) ? "heart" : "heart-outline"}
              label={
                isFavorite(purchase.wine.id)
                  ? "In Favorites"
                  : "Add to Favorites"
              }
              onPress={() => toggle(purchase.wine)}
              style={styles.largeButton}
            />
            <ExtrasSection wineId={purchase.wine.id} />
          </>
        ) : purchases ? (
          <NoPurchases />
        ) : (
          <Card>
            {failed ? (
              <EmptyText>Couldn’t load your purchase history.</EmptyText>
            ) : (
              <SkeletonLines lines={4} />
            )}
          </Card>
        )}

        <View style={styles.actions}>
          <AppButton
            label="Done"
            onPress={() => router.dismissTo("/")}
            style={styles.largeButton}
          />
          <AppButton
            label="View purchase history"
            variant="text"
            onPress={() => router.dismissTo("/PurchaseHistory")}
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  largeButton: {
    minHeight: 52,
  },
  actions: {
    // Keeps the buttons at the bottom on tall screens.
    marginTop: "auto",
    gap: spacing.sm,
  },
});
