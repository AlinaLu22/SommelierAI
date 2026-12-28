import { Pressable, StyleSheet, Text, View } from "react-native";

import { STATUS_COLORS } from "@/components/matches/ShelfPreview";
import { Icon } from "@/components/ui/Icon";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { ShelfWine } from "@/types/match";

type Props = {
  entry: ShelfWine;
  onPress: () => void;
};

export function MatchRow({ entry, onPress }: Props) {
  const { wine, status, bottleNumbers } = entry;
  const details = [wine.year, wine.region].filter(Boolean).join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens bottle info"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.number, { backgroundColor: STATUS_COLORS[status] }]}>
        <Text style={styles.numberLabel} allowFontScaling={false}>
          {bottleNumbers[0]}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{wine.name}</Text>
        <Text style={styles.winery}>{wine.winery}</Text>
        {details ? <Text style={styles.details}>{details}</Text> : null}
        <Text style={styles.description} numberOfLines={3}>
          {wine.description}
        </Text>
        <Text style={[styles.status, { color: STATUS_COLORS[status] }]}>
          {status === "recognized" ? "Recognised" : "Best guess — check the label"}
          {bottleNumbers.length > 1 ? ` · ${bottleNumbers.length} bottles` : ""}
        </Text>
      </View>
      <Icon name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.75,
  },
  number: {
    minWidth: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  numberLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.onFilled,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  winery: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.accent,
  },
  details: {
    fontSize: 13,
    color: colors.textMuted,
  },
  description: {
    fontSize: 14,
    color: colors.text,
  },
  status: {
    fontSize: 12,
    fontWeight: "700",
  },
});
