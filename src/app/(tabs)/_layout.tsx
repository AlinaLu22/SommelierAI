import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AccountButton } from "@/components/account/AccountButton";
import { Icon, type IconName } from "@/components/ui/Icon";
import { REQUIRE_SIGN_IN } from "@/constants/auth";
import { colors } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

type Tab = {
  name: string;
  title: string;
  label: string;
  icon: IconName;
};

const TABS: Tab[] = [
  { name: "PhotoPage", title: "Scan", label: "Scan", icon: "camera-outline" },
  { name: "Searching", title: "Searching", label: "Searching", icon: "search-outline" },
  { name: "Favorites", title: "Favorites", label: "Favorites", icon: "heart-outline" },
  { name: "PurchaseHistory", title: "Purchase history", label: "History", icon: "time-outline" },
];

export default function TabsLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={colors.accent}
          accessibilityLabel="Loading"
        />
      </View>
    );
  }
  if (REQUIRE_SIGN_IN && !user) {
    return <Redirect href="/sign-up" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.accent,
        headerRight: () => <AccountButton />,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: { backgroundColor: colors.card },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarHideOnKeyboard: true,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarLabel: tab.label,
            tabBarIcon: ({ focused, size }) => (
              <Icon
                name={tab.icon}
                color={focused ? colors.accent : colors.textMuted}
                size={size}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
});
