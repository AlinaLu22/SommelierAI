import { Pressable, StyleSheet, Text, View } from "react-native";

import { MatchThumbnail } from "@/components/matches/MatchThumbnail";
import { Icon } from "@/components/ui/Icon";
import { KosherBadge } from "@/components/wine/KosherBadge";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { WineMatch } from "@/types/match";

type Props = {
  wine: WineMatch;
  onPress: () => void;
};

export function MatchRow({ wine, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens bottle info"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <MatchThumbnail uri={wine.imageUri} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {wine.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {wine.shortDescription ?? wine.winery}
        </Text>
      </View>
      <View style={styles.side}>
        <View
          style={styles.rating}
          accessible
          accessibilityLabel={`Rated ${wine.rating.toFixed(1)} out of 5`}
        >
          <Icon name="star" size={18} color={colors.accent} />
          <Text style={styles.ratingValue}>{wine.rating.toFixed(1)}</Text>
        </View>
        <View>
          <KosherBadge isKosher={wine.isKosher} />
        </View>
      </View>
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
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
  side: {
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  ratingValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
});
