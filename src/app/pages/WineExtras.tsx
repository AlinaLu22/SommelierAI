import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottleThumbnail } from "@/components/purchase/BottleThumbnail";
import { Card, EmptyText } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";

/** The music and food pairing saved with a favorite. */
export default function WineExtras() {
  const insets = useSafeAreaInsets();
  const { wineId } = useLocalSearchParams<{ wineId?: string }>();
  const { favorites, failed } = useFavorites();
  const favorite = favorites?.find((item) => item.wine.id === wineId);

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Wine extras")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {favorite ? (
          <>
            <Card style={shadows.soft}>
              <View style={styles.row}>
                <BottleThumbnail uri={favorite.wine.imageUrl} width={56} />
                <View style={styles.info}>
                  <Text style={styles.name} accessibilityRole="header">
                    {favorite.wine.name}
                  </Text>
                  <Text style={styles.secondary}>{favorite.wine.winery}</Text>
                </View>
              </View>
            </Card>

            <Card title="First sip music" style={shadows.soft}>
              <View style={styles.row}>
                <Icon
                  name="musical-notes-outline"
                  size={28}
                  color={colors.accent}
                />
                <View style={styles.info}>
                  <Text style={styles.item}>{favorite.music.title}</Text>
                  <Text style={styles.secondary}>{favorite.music.artist}</Text>
                </View>
              </View>
            </Card>

            <Card title="Food pairing" style={shadows.soft}>
              {favorite.foodPairing.map((food) => (
                <View key={food} style={styles.row}>
                  <Icon
                    name="restaurant-outline"
                    size={20}
                    color={colors.accent}
                  />
                  <Text style={styles.item}>{food}</Text>
                </View>
              ))}
            </Card>
          </>
        ) : favorites ? (
          <Card>
            <EmptyText>This bottle isn’t in your Favorites.</EmptyText>
          </Card>
        ) : (
          <LoadingCard
            failed={failed}
            failedMessage="Couldn’t load your favorites."
          />
        )}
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
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  item: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  secondary: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
