// The building blocks shared by cocktail and dish recipes.
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

export function Chips({ children }: { children: ReactNode }) {
  return <View style={styles.chips}>{children}</View>;
}

export function Chip({
  label,
  accessibilityLabel,
}: {
  label: string;
  accessibilityLabel?: string;
}) {
  return (
    <Text style={styles.chip} accessibilityLabel={accessibilityLabel}>
      {label}
    </Text>
  );
}

export function RecipeHeading({ children }: { children: string }) {
  return (
    <Text style={styles.heading} accessibilityRole="header">
      {children}
    </Text>
  );
}

/** The amount in a fixed-width column, then the name. */
export function IngredientRow({
  amount,
  name,
  badge,
}: {
  amount: string;
  name: string;
  badge?: string;
}) {
  return (
    <View style={styles.line}>
      <Text style={styles.amount}>{amount}</Text>
      <View style={styles.ingredient}>
        <Text style={styles.body}>{name}</Text>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
      </View>
    </View>
  );
}

export function Steps({ steps }: { steps: string[] }) {
  return steps.map((step, index) => (
    <View key={step} style={styles.line}>
      <Text style={styles.number}>{index + 1}</Text>
      <Text style={[styles.body, styles.fill]}>{step}</Text>
    </View>
  ));
}

/** A light-burgundy box, optionally with an icon at the start. */
export function Highlight({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: string;
}) {
  return (
    <View style={styles.highlight}>
      {icon}
      <Text style={[styles.body, styles.fill]}>{children}</Text>
    </View>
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
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  heading: {
    marginTop: spacing.sm,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  line: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  amount: {
    width: 76,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.text,
  },
  ingredient: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: spacing.sm,
  },
  body: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  badge: {
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    color: colors.onFilled,
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "700",
  },
  number: {
    width: 22,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    color: colors.accent,
  },
  fill: {
    flex: 1,
  },
  highlight: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
  },
});
