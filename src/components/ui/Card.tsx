import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

type Props = {
  title?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function Card({ title, style, children }: Props) {
  return (
    <View style={[styles.card, style]}>
      {title ? (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** Message shown inside a card when a section has no data. */
export function EmptyText({ children }: { children: string }) {
  return <Text style={styles.empty}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  empty: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.md,
  },
});
