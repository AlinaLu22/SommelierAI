import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { NoPurchases } from "@/components/purchase/NoPurchases";
import { PurchaseRow } from "@/components/purchase/PurchaseRow";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { Snackbar } from "@/components/ui/Snackbar";
import { colors, spacing } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";
import { usePurchases } from "@/hooks/usePurchases";
import type { Purchase } from "@/types/purchase";
import { confirmAction } from "@/utils/dialogs";
import { oneBottleInfoHref } from "@/utils/oneBottleInfoHref";

export default function PurchaseHistory() {
  const { purchases, failed, remove, restore, clear } = usePurchases();
  const { isFavorite, toggle } = useFavorites();
  /** The latest removal, while it can still be undone. */
  const [removed, setRemoved] = useState<Purchase>();
  const hasPurchases = Boolean(purchases?.length);

  function confirmRemove(purchase: Purchase) {
    confirmAction({
      title: "Remove from history?",
      confirmLabel: "Remove",
      onConfirm: async () => {
        if (await remove(purchase)) setRemoved(purchase);
      },
    });
  }

  function confirmClear() {
    confirmAction({
      title: "Clear all history?",
      message: "Your favorites are kept.",
      confirmLabel: "Clear all",
      onConfirm: () => {
        setRemoved(undefined);
        clear();
      },
    });
  }

  return (
    <View style={styles.screen}>
      <Tabs.Screen
        options={{
          headerRight: () =>
            hasPurchases ? (
              <Pressable
                accessibilityRole="button"
                onPress={confirmClear}
                style={styles.headerButton}
              >
                <Text style={styles.headerButtonLabel}>Clear all</Text>
              </Pressable>
            ) : null,
        }}
      />
      <FlatList
        contentContainerStyle={[
          styles.content,
          // Lets the last row scroll above the snackbar.
          removed && styles.contentWithSnackbar,
        ]}
        data={purchases ?? []}
        keyExtractor={(purchase) => purchase.id}
        renderItem={({ item }) => (
          <PurchaseRow
            purchase={item}
            isFavorite={isFavorite(item.wine.id)}
            onPress={() =>
              router.push(oneBottleInfoHref({ wineId: item.wine.id }))
            }
            onToggleFavorite={() => toggle(item.wine)}
            onDelete={() => confirmRemove(item)}
          />
        )}
        ListEmptyComponent={
          purchases ? (
            <NoPurchases />
          ) : (
            <LoadingCard
              failed={failed}
              failedMessage="Couldn’t load your purchase history."
            />
          )
        }
      />
      {removed ? (
        <Snackbar
          key={removed.id}
          message="Removed from history"
          actionLabel="Undo"
          onAction={() => {
            restore(removed);
            setRemoved(undefined);
          }}
          onDismiss={() => setRemoved(undefined)}
        />
      ) : null}
    </View>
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
  contentWithSnackbar: {
    paddingBottom: 88,
  },
  headerButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  headerButtonLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.accent,
  },
});
