import { StyleSheet, View } from "react-native";

import { EmptyText } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors, spacing } from "@/constants/theme";

export function EmptyState({
  icon,
  message,
}: {
  icon: IconName;
  message: string;
}) {
  return (
    <View style={styles.container}>
      <Icon name={icon} size={56} color={colors.accent} />
      <EmptyText>{message}</EmptyText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.xl,
  },
});
