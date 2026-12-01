import { useEffect, useEffectEvent } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing } from "@/constants/theme";

type Props = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  duration?: number;
};

/**
 * A message at the bottom of the screen that hides itself, with an optional
 * action. Give it a new `key` to restart the timer.
 */
export function Snackbar({
  message,
  actionLabel,
  onAction,
  onDismiss,
  duration = 5000,
}: Props) {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    const timer = setTimeout(() => dismiss(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <View style={styles.snackbar} accessibilityLiveRegion="polite">
      <Text style={styles.message}>
        {message}
        {actionLabel ? " ·" : ""}
      </Text>
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.action}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  snackbar: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    maxWidth: 568,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.text,
    ...shadows.soft,
  },
  message: {
    flexShrink: 1,
    fontSize: 15,
    color: colors.onFilled,
  },
  action: {
    minHeight: 44,
    minWidth: 56,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.accentSoft,
    textDecorationLine: "underline",
  },
});
