import { StyleSheet, TextInput } from "react-native";

import { MAX_DESCRIPTION_LENGTH } from "@/constants/taste";
import { colors, radius, spacing } from "@/constants/theme";

type Props = {
  accessibilityLabel: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
};

export function DescriptionInput(props: Props) {
  return (
    <TextInput
      {...props}
      multiline
      maxLength={MAX_DESCRIPTION_LENGTH}
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 88,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    fontSize: 15,
    color: colors.text,
    textAlignVertical: "top",
  },
});
