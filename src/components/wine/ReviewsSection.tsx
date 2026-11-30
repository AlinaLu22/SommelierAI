import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { RatingStars } from "@/components/wine/RatingStars";
import { colors, radius, spacing } from "@/constants/theme";
import type { AsyncState } from "@/types/asyncState";
import type { Review } from "@/types/wine";

// Placeholder design. Everything about how reviews look lives in this file.

const PREVIEW_COUNT = 3;

export function ReviewsSection({ state }: { state: AsyncState<Review[]> }) {
  return (
    <Card title="Reviews">
      {state.status === "loading" ? <SkeletonLines lines={5} /> : null}
      {state.status === "empty" ? <EmptyText>No reviews yet</EmptyText> : null}
      {state.status === "loaded" ? (
        <>
          {state.data.slice(0, PREVIEW_COUNT).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          <AppButton
            label="See all reviews"
            variant="secondary"
            // TODO: Navigate to the full reviews list.
            onPress={() => {}}
          />
        </>
      ) : null}
    </Card>
  );
}

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <View style={styles.review}>
      <View style={styles.header}>
        <Text style={styles.userName} numberOfLines={1}>
          {review.userName}
        </Text>
        <Text style={styles.date}>{formatDate(review.date)}</Text>
      </View>
      <RatingStars rating={review.rating} size={14} />
      <Text style={styles.text}>{review.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  review: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.xs,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  userName: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  date: {
    fontSize: 13,
    color: colors.textMuted,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
