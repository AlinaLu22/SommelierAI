import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { CATEGORY_ICONS, KASHRUT_LABELS } from "@/constants/dishes";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { FoodPairing } from "@/types/recipe";
import { formatMinutes } from "@/utils/formatMinutes";

type Props = {
  pairing: FoodPairing;
  onPress: () => void;
};

export function DishCard({ pairing, onPress }: Props) {
  const details = [
    pairing.minutes ? formatMinutes(pairing.minutes) : undefined,
    pairing.kashrut ? KASHRUT_LABELS[pairing.kashrut] : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  const icon = CATEGORY_ICONS[pairing.category] ?? CATEGORY_ICONS.other;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={
        pairing.recipeId ? "Opens the recipe" : "Recipe coming soon"
      }
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Icon {...icon} size={24} color={colors.accent} />
      </View>
      <View style={styles.info}>
        <Text style={styles.dish}>{pairing.dish}</Text>
        {details ? <Text style={styles.details}>{details}</Text> : null}
        <Text style={styles.note}>{pairing.note}</Text>
      </View>
      {pairing.recipeId ? (
        <Icon name="chevron-forward" size={20} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.75,
  },
  icon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  dish: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  details: {
    fontSize: 13,
    color: colors.textMuted,
  },
  note: {
    fontSize: 14,
    color: colors.text,
  },
});
