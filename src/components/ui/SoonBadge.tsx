import { StyleSheet, Text } from "react-native";

import { colors, radius } from "@/constants/theme";

export function SoonBadge() {
  return (
    <Text style={styles.badge} maxFontSizeMultiplier={1.2}>
      Soon
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    // Never squeezed onto two lines.
    flexShrink: 0,
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    color: colors.accent,
    fontSize: 11,
    fontWeight: "700",
  },
});
