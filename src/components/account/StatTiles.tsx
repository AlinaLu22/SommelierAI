import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { SoonBadge } from "@/components/ui/SoonBadge";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import { openPlaceholder } from "@/utils/openPlaceholder";

type Props = {
  /** `undefined` while loading. */
  bottleCount?: number;
  favoriteCount?: number;
};

export function StatTiles({ bottleCount, favoriteCount }: Props) {
  return (
    <View style={styles.row}>
      <Tile
        label="Bottles"
        value={bottleCount}
        onPress={() => router.dismissTo("/PurchaseHistory")}
      />
      <Tile
        label="Favorites"
        value={favoriteCount}
        onPress={() => router.dismissTo("/Favorites")}
      />
      <Tile label="Scans" value="—" soon onPress={() => openPlaceholder("scans")} />
    </View>
  );
}

function Tile({
  label,
  value = "…",
  soon = false,
  onPress,
}: {
  label: string;
  value?: number | string;
  soon?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={soon ? `${label}, coming soon` : `${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {soon ? <SoonBadge /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minHeight: 96,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.75,
  },
  value: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.accent,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
