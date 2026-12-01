import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/account/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { UserAccount } from "@/types/auth";
import { formatMonthYear } from "@/utils/formatDate";
import { openPlaceholder } from "@/utils/openPlaceholder";

export function ProfileCard({ user }: { user: UserAccount }) {
  return (
    <Card style={[shadows.soft, styles.card]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Profile photo, coming soon"
        onPress={() => openPlaceholder("photo")}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Avatar nickname={user.nickname} size={72} />
        <View style={styles.camera}>
          <Icon name="camera" size={14} color={colors.accent} />
        </View>
      </Pressable>
      <Text style={styles.nickname} accessibilityRole="header">
        {user.nickname}
      </Text>
      <Text style={styles.since}>
        Member since {formatMonthYear(user.createdAt)}
      </Text>
      <View style={styles.pill}>
        <Icon
          name="shield-checkmark-outline"
          size={16}
          color={colors.accent}
        />
        <Text style={styles.pillLabel}>18+ confirmed</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  camera: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  nickname: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  since: {
    fontSize: 14,
    color: colors.textMuted,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accent,
  },
});
