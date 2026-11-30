import { Stack, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Card, EmptyText } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ENABLED_EXTRAS } from "@/constants/extras";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";

/** One placeholder screen shared by all the "Extras" tiles. */
export default function ExtraPlaceholder() {
  const { extra: extraId } = useLocalSearchParams<{ extra?: string }>();
  const extra = ENABLED_EXTRAS.find((item) => item.id === extraId);

  return (
    <>
      <Stack.Screen options={screenHeaderOptions(extra?.label ?? "Extras")} />
      <View style={styles.screen}>
        <Card style={shadows.soft}>
          {extra ? (
            <View style={styles.content}>
              <Icon name={extra.icon} size={64} color={colors.accent} />
              <Text style={styles.title} accessibilityRole="header">
                {extra.label}
              </Text>
              <EmptyText>Coming soon</EmptyText>
            </View>
          ) : (
            <EmptyText>This feature isn’t available.</EmptyText>
          )}
        </Card>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  content: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
});
