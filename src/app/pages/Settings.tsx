import { Stack } from "expo-router";
import { Fragment } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ListRow } from "@/components/account/ListRow";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { screenHeaderOptions } from "@/constants/header";
import { SETTINGS, type SettingsRow } from "@/constants/settings";
import { colors, shadows, spacing } from "@/constants/theme";
import { useAccountActions } from "@/hooks/useAccountActions";
import { useAuth } from "@/hooks/useAuth";
import { openPlaceholder } from "@/utils/openPlaceholder";

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { confirmLogOut, confirmDeleteAccount } = useAccountActions();

  /** What tapping a row does. Rows without an action can't be tapped. */
  function actionFor({ id, status }: SettingsRow) {
    if (status === "soon") return () => openPlaceholder(id);
    if (id === "logout") return confirmLogOut;
    if (id === "delete") return confirmDeleteAccount;
    return undefined;
  }

  // There is no account to act on unless someone is signed in.
  const sections = SETTINGS.filter(
    (section) => section.title !== "Account" || user,
  );

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Settings")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        {sections.map((section) => (
          <Fragment key={section.title}>
            <SectionTitle>{section.title}</SectionTitle>
            <Card style={[shadows.soft, styles.card]}>
              {section.rows
                .filter((row) => row.status !== "hidden")
                .map((row) => {
                  const onPress = actionFor(row);
                  return (
                    <ListRow
                      key={row.id}
                      icon={row.icon}
                      title={row.title}
                      value={row.value}
                      soon={row.status === "soon"}
                      trailing={onPress ? "chevron-forward" : undefined}
                      color={row.destructive ? colors.error : undefined}
                      onPress={onPress}
                    />
                  );
                })}
            </Card>
          </Fragment>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    gap: 0,
    paddingVertical: spacing.sm,
  },
});
