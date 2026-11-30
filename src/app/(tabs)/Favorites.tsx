import { router } from "expo-router";
import { FlatList, StyleSheet } from "react-native";

import { FavoriteRow } from "@/components/favorites/FavoriteRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { colors, spacing } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";

export default function Favorites() {
  const { favorites, failed, toggle } = useFavorites();

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={favorites ?? []}
      keyExtractor={(favorite) => favorite.wine.id}
      renderItem={({ item }) => (
        <FavoriteRow
          favorite={item}
          onPress={() =>
            router.push({
              pathname: "/pages/WineExtras",
              params: { wineId: item.wine.id },
            })
          }
          onRemove={() => toggle(item.wine)}
        />
      )}
      ListEmptyComponent={
        favorites ? (
          <EmptyState
            icon="heart-outline"
            message="No favorites yet. Save a bottle you liked."
          />
        ) : (
          <LoadingCard
            failed={failed}
            failedMessage="Couldn’t load your favorites."
          />
        )
      }
    />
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
