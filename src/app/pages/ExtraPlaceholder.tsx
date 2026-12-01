import { Stack, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Card, EmptyText } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ENABLED_EXTRAS, LEGAL_PAGES } from "@/constants/extras";
import { screenHeaderOptions } from "@/constants/header";
import { SOON_PAGES } from "@/constants/soonPages";
import { colors, shadows, spacing } from "@/constants/theme";

/** One placeholder screen for everything that is coming soon. */
export default function ExtraPlaceholder() {
  const { extra: extraId } = useLocalSearchParams<{ extra?: string }>();
  const extra = [...ENABLED_EXTRAS, ...LEGAL_PAGES, ...SOON_PAGES].find(
    (item) => item.id === extraId,
  );

  return (
    <>
      <Stack.Screen options={screenHeaderOptions(extra?.label ?? "Extras")} />
      <View style={styles.screen}>
        <Card style={shadows.soft}>
          {extra ? (
            <View style={styles.content}>
              <Icon {...extra.icon} size={64} color={colors.accent} />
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
