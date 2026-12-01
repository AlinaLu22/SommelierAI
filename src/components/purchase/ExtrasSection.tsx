import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { SoonBadge } from "@/components/ui/SoonBadge";
import { ENABLED_EXTRAS } from "@/constants/extras";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import { openPlaceholder } from "@/utils/openPlaceholder";

export function ExtrasSection({ wineId }: { wineId: string }) {
  if (ENABLED_EXTRAS.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        Extras
      </Text>
      <View style={styles.row}>
        {ENABLED_EXTRAS.map((extra) => (
          <Pressable
            key={extra.id}
            accessibilityRole="button"
            accessibilityLabel={
              extra.page ? extra.label : `${extra.label}, coming soon`
            }
            onPress={() => {
              if (extra.page) {
                router.push({ pathname: extra.page, params: { wineId } });
              } else openPlaceholder(extra.id);
            }}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            {extra.page ? null : (
              <View style={styles.badge}>
                <SoonBadge />
              </View>
            )}
            <Icon {...extra.icon} size={26} color={colors.accent} />
            <Text
              style={styles.label}
              numberOfLines={2}
              maxFontSizeMultiplier={1.2}
            >
              {extra.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    maxWidth: 140,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.xs,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.75,
  },
  // In the corner, so tiles with and without it line up.
  badge: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
  },
});
