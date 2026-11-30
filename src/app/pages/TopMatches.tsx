import { router, Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MatchRow } from "@/components/matches/MatchRow";
import { ShelfPreview } from "@/components/matches/ShelfPreview";
import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";
import { useTopMatches } from "@/hooks/useTopMatches";
import { oneBottleInfoHref } from "@/utils/oneBottleInfoHref";

export default function TopMatches() {
  const insets = useSafeAreaInsets();
  const { photoUri = "" } = useLocalSearchParams<{ photoUri?: string }>();
  const matches = useTopMatches(photoUri);

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Top matches")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {photoUri ? (
          <Card style={shadows.soft}>
            <ShelfPreview
              key={photoUri}
              uri={photoUri}
              matches={matches.status === "loaded" ? matches.data : []}
            />
            {matches.status === "loading" ? (
              <View style={styles.loading} accessibilityLiveRegion="polite">
                <ActivityIndicator color={colors.accent} />
                <Text style={styles.loadingText}>
                  Finding the best matches…
                </Text>
              </View>
            ) : null}
          </Card>
        ) : null}

        {matches.status === "empty" ? (
          <Card style={shadows.soft}>
            <EmptyText>{"We couldn't recognise any bottles"}</EmptyText>
            <AppButton
              label="Retake photo"
              icon="camera-outline"
              // Returns to the camera, even if it isn't the previous screen.
              onPress={() => router.dismissTo("/PhotoPage")}
              style={styles.retake}
            />
          </Card>
        ) : null}

        {matches.status === "loaded"
          ? matches.data.map((wine) => (
              <MatchRow
                key={wine.id}
                wine={wine}
                onPress={() =>
                  router.push(oneBottleInfoHref({ wineId: wine.id }))
                }
              />
            ))
          : null}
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
  loading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textMuted,
  },
  retake: {
    minHeight: 52,
  },
});
