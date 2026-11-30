import { StyleSheet, Text, View } from "react-native";

import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { RatingStars } from "@/components/wine/RatingStars";
import { colors, spacing } from "@/constants/theme";
import type { AsyncState } from "@/types/asyncState";
import type { Wine } from "@/types/wine";

export function RatingSummary({ state }: { state: AsyncState<Wine> }) {
  return (
    <Card title="Rating">
      {state.status === "loading" ? <SkeletonLines lines={2} /> : null}
      {state.status === "empty" ||
      (state.status === "loaded" && state.data.ratingCount === 0) ? (
        <EmptyText>No ratings yet</EmptyText>
      ) : null}
      {state.status === "loaded" && state.data.ratingCount > 0 ? (
        <View style={styles.row}>
          <Text style={styles.value}>
            {state.data.rating.toFixed(1)}
            <Text style={styles.scale}> / 5</Text>
          </Text>
          <View style={styles.details}>
            <RatingStars rating={state.data.rating} size={24} />
            <Text style={styles.count}>
              {state.data.ratingCount.toLocaleString("en-US")}{" "}
              {state.data.ratingCount === 1 ? "rating" : "ratings"}
            </Text>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.lg,
  },
  value: {
    fontSize: 36,
    fontWeight: "700",
    color: colors.text,
  },
  scale: {
    fontSize: 18,
    fontWeight: "400",
    color: colors.textMuted,
  },
  details: {
    gap: spacing.xs,
  },
  count: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
