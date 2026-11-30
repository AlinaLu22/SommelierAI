import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

export function KosherBadge({ isKosher }: { isKosher: boolean | null }) {
  const label =
    isKosher === null ? "Unknown" : isKosher ? "Kosher" : "Not kosher";

  return (
    <View
      style={[
        styles.badge,
        isKosher === null
          ? styles.unknown
          : isKosher
            ? styles.kosher
            : styles.notKosher,
      ]}
      accessible
      accessibilityLabel={
        isKosher === null ? "Kosher status unknown" : label
      }
    >
      <Text style={[styles.label, isKosher === null && styles.unknownLabel]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  kosher: {
    backgroundColor: colors.kosher,
    borderColor: colors.kosher,
  },
  notKosher: {
    backgroundColor: colors.notKosher,
    borderColor: colors.notKosher,
  },
  unknown: {
    borderColor: colors.notKosher,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.onFilled,
  },
  unknownLabel: {
    color: colors.notKosher,
  },
});
