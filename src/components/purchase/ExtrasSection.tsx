import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { ENABLED_EXTRAS } from "@/constants/extras";
import { colors, radius, shadows, spacing } from "@/constants/theme";

export function ExtrasSection() {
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
            accessibilityLabel={`${extra.label}, coming soon`}
            onPress={() =>
              router.push({
                pathname: "/pages/ExtraPlaceholder",
                params: { extra: extra.id },
              })
            }
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            <Text style={styles.badge} maxFontSizeMultiplier={1.2}>
              Soon
            </Text>
            <Icon name={extra.icon} size={26} color={colors.accent} />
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
  badge: {
    alignSelf: "flex-end",
    overflow: "hidden",
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
  },
});
