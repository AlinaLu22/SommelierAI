import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { colors, spacing } from "@/constants/theme";
import type { AsyncState } from "@/types/asyncState";

const COLLAPSED_LINES = 4;
// A character count is a rough but cross-platform test for "longer than 4 lines".
const LONG_TEXT_LENGTH = 180;

export function WineDescription({ state }: { state: AsyncState<string> }) {
  return (
    <Card title="Description">
      {state.status === "loading" ? <SkeletonLines lines={4} /> : null}
      {state.status === "empty" ? (
        <EmptyText>No description available yet.</EmptyText>
      ) : null}
      {state.status === "loaded" ? (
        <ExpandableText text={state.data} />
      ) : null}
    </Card>
  );
}

function ExpandableText({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = text.length > LONG_TEXT_LENGTH;

  return (
    <View style={styles.content}>
      <Text
        style={styles.text}
        numberOfLines={isLong && !isExpanded ? COLLAPSED_LINES : undefined}
      >
        {text}
      </Text>
      {isLong ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          hitSlop={spacing.md}
          onPress={() => setIsExpanded((value) => !value)}
          style={styles.toggle}
        >
          <Text style={styles.toggleLabel}>
            {isExpanded ? "Read less" : "Read more"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  toggle: {
    alignSelf: "flex-start",
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.accent,
  },
});
