import { StyleSheet, Text, View } from "react-native";

import { IconButton } from "@/components/ui/IconButton";
import { colors, radius, spacing } from "@/constants/theme";

const MAX_LABEL_LENGTH = 32;

type Props = {
  text: string;
  onClear: () => void;
};

/** "Searching for: …" with a button to clear it. */
export function ActiveSearchChip({ text, onClear }: Props) {
  const short =
    text.length > MAX_LABEL_LENGTH
      ? `${text.slice(0, MAX_LABEL_LENGTH).trimEnd()}…`
      : text;

  return (
    <View style={styles.chip}>
      <Text style={styles.label} numberOfLines={2}>
        Searching for: {short}
      </Text>
      <IconButton
        icon="close"
        size={20}
        accessibilityLabel="Clear search"
        onPress={onClear}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "center",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  label: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.accent,
  },
});
