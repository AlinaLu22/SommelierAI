import { Tabs } from "expo-router/js-tabs";

import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/constants/theme";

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
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.accent,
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
