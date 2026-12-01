import { StyleSheet, Text } from "react-native";

import { colors, spacing } from "@/constants/theme";

/** A grey uppercase heading above a card. */
export function SectionTitle({ children }: { children: string }) {
  return (
    <Text style={styles.title} accessibilityRole="header">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
});
