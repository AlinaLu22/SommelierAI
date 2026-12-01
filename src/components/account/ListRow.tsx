import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { SoonBadge } from "@/components/ui/SoonBadge";
import { colors, spacing } from "@/constants/theme";

type Props = {
  title: string;
  icon?: IconName;
  value?: string;
  /** Extra content after the value, e.g. a "Verified" mark. */
  detail?: ReactNode;
  soon?: boolean;
  /** Icon at the end of the row. */
  trailing?: "chevron-forward" | "lock-closed-outline";
  color?: string;
  /** Without it the row can't be tapped. */
  onPress?: () => void;
};

export function ListRow({
  title,
  icon,
  value,
  detail,
  soon = false,
  trailing,
  color = colors.text,
  onPress,
}: Props) {
  return (
    <Pressable
      accessible
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon ? <Icon name={icon} size={22} color={color} /> : null}
      <Text style={[styles.title, { color }]}>{title}</Text>
      <View style={styles.end}>
        {value ? (
          <Text style={styles.value} numberOfLines={2}>
            {value}
          </Text>
        ) : null}
        {detail}
        {soon ? <SoonBadge /> : null}
      </View>
      {trailing ? (
        <Icon name={trailing} size={18} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    flexShrink: 0,
    maxWidth: "60%",
    fontSize: 16,
  },
  end: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
  value: {
    flexShrink: 1,
    fontSize: 15,
    textAlign: "right",
    color: colors.textMuted,
  },
});
