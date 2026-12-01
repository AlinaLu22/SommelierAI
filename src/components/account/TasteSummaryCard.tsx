import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { SWEETNESS_LABELS } from "@/constants/taste";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import type { TasteProfile } from "@/types/search";

/** `taste` is `undefined` while loading and `null` if none is saved. */
export function TasteSummaryCard({ taste }: { taste?: TasteProfile | null }) {
  const chips = taste
    ? [
        ...taste.colors.map((color) => WINE_TYPE_LABELS[color]),
        ...taste.sweetness.map((level) => SWEETNESS_LABELS[level]),
        ...(taste.kosherOnly ? ["Kosher"] : []),
      ]
    : [];
  const firstLine = taste?.text.split("\n")[0]?.trim();
  const isEmpty = chips.length === 0 && !firstLine;

  return (
    <Card title="My taste" style={shadows.soft}>
      {taste === undefined ? (
        <SkeletonLines lines={2} />
      ) : isEmpty ? (
        <EmptyText>No taste saved yet.</EmptyText>
      ) : (
        <>
          {chips.length > 0 ? (
            <View style={styles.chips}>
              {chips.map((chip) => (
                <Text key={chip} style={styles.chip}>
                  {chip}
                </Text>
              ))}
            </View>
          ) : null}
          {firstLine ? (
            <Text style={styles.text} numberOfLines={1}>
              {firstLine}
            </Text>
          ) : null}
        </>
      )}
      <AppButton
        label="Edit my taste"
        variant="secondary"
        onPress={() => router.dismissTo("/Searching")}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    overflow: "hidden",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    color: colors.onFilled,
    fontSize: 14,
    fontWeight: "600",
  },
  text: {
    fontSize: 15,
    color: colors.text,
  },
});
