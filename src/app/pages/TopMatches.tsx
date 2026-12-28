import { router, Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MatchRow } from "@/components/matches/MatchRow";
import { ShelfPreview } from "@/components/matches/ShelfPreview";
import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { MAX_BOTTLES_PER_ROW } from "@/constants/api";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";
import { useIdentifiedBottles } from "@/hooks/useIdentifiedBottles";
import { useShelfScan } from "@/hooks/useShelfScan";
import { groupWines } from "@/services/matching";
import { oneBottleInfoHref } from "@/utils/oneBottleInfoHref";

/** Every wine found on the shelf photo. */
export default function ShelfResults() {
  const insets = useSafeAreaInsets();
  const { photoUri = "" } = useLocalSearchParams<{ photoUri?: string }>();
  const { data, error, isLoading, retry } = useShelfScan(photoUri);

  const named = useIdentifiedBottles(photoUri);

  // Bottles the user named count as recognized from then on.
  const bottles = (data?.bottles ?? []).map((bottle) => {
    const wine = named?.get(bottle.index);
    return wine
      ? { ...bottle, status: "recognized" as const, confidence: 1, wine }
      : bottle;
  });
  const wines = named ? groupWines(bottles) : (data?.wines ?? []);
  const unknown = bottles.filter(
    (bottle) => bottle.status === "not_recognized",
  );

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Wines on this shelf")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {photoUri ? (
          <Card style={shadows.soft}>
            <ShelfPreview key={photoUri} uri={photoUri} bottles={bottles} />
            {isLoading ? (
              <View style={styles.loading} accessibilityLiveRegion="polite">
                <ActivityIndicator color={colors.accent} />
                <Text style={styles.muted}>
                  Reading the labels… this can take a minute.
                </Text>
              </View>
            ) : null}
            {data && bottles.length > 0 ? (
              <Text style={styles.summary}>
                Bottles found: {bottles.length} · identified:{" "}
                {bottles.length - unknown.length}
              </Text>
            ) : null}
          </Card>
        ) : null}

        {data?.warnings.map((warning) => (
          <Card key={warning} style={shadows.soft}>
            <Text style={styles.warning} accessibilityLiveRegion="polite">
              {warning}
            </Text>
          </Card>
        ))}

        {data && data.skippedBottles > 0 ? (
          <Card style={shadows.soft}>
            <Text style={styles.warning} accessibilityLiveRegion="polite">
              More than {MAX_BOTTLES_PER_ROW} bottles in a row. Only the central
              part of the photo was read; bottles left out: {data.skippedBottles}.
              To read them, photograph them separately.
            </Text>
          </Card>
        ) : null}

        {error ? (
          <Card style={shadows.soft}>
            <EmptyText>{error.message}</EmptyText>
            <AppButton label="Retry" onPress={retry} style={styles.button} />
          </Card>
        ) : null}

        {wines.map((entry) => (
          <MatchRow
            key={entry.wine.id}
            entry={entry}
            onPress={() =>
              router.push(oneBottleInfoHref({ wineId: entry.wine.id }))
            }
          />
        ))}

        {data && wines.length === 0 ? (
          <Card style={shadows.soft}>
            <EmptyText>
              {bottles.length === 0
                ? "We couldn't find any bottles."
                : "We found bottles, but couldn't read their labels. Move closer and hold the phone straight."}
            </EmptyText>
          </Card>
        ) : null}

        {data && wines.length > 0 && unknown.length > 0 ? (
          <Text style={[styles.muted, styles.note]}>
            Not recognised: {unknown.length}. Photograph them closer for a
            better result, or add them to your own wines.
          </Text>
        ) : null}

        {unknown.map((bottle) =>
          bottle.unrecognizedId === undefined ? null : (
            <Card key={bottle.index} style={shadows.soft}>
              <Text style={styles.summary}>
                Bottle {bottle.index} wasn&apos;t found
              </Text>
              {bottle.labelText ? (
                <Text style={[styles.muted, styles.note]} numberOfLines={2}>
                  We read: {bottle.labelText}
                </Text>
              ) : null}
              <AppButton
                label="Add this wine"
                icon="add-circle-outline"
                variant="secondary"
                onPress={() =>
                  router.push({
                    pathname: "/pages/AddOwnWine",
                    params: {
                      photoUri,
                      bottleIndex: String(bottle.index),
                      unrecognizedId: String(bottle.unrecognizedId),
                      labelText: bottle.labelText,
                    },
                  })
                }
                style={styles.button}
              />
            </Card>
          ),
        )}

        {!isLoading ? (
          <AppButton
            label="Retake photo"
            icon="camera-outline"
            variant="secondary"
            // Returns to the camera, even if it isn't the previous screen.
            onPress={() => router.dismissTo("/PhotoPage")}
            style={styles.button}
          />
        ) : null}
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
  muted: {
    flexShrink: 1,
    fontSize: 15,
    color: colors.textMuted,
  },
  note: {
    textAlign: "center",
  },
  warning: {
    fontSize: 15,
    textAlign: "center",
    color: colors.accent,
  },
  summary: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
  },
  button: {
    minHeight: 52,
  },
});
