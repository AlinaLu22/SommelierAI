import { use, type Ref } from "react";
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";

import { RevealInputContext } from "@/components/auth/AuthScreen";
import { colors, radius, spacing } from "@/constants/theme";

type Props = Omit<TextInputProps, "ref"> & {
  ref?: Ref<TextInputInstance>;
  accessibilityLabel: string;
  hasError?: boolean;
};

export function FormInput({ hasError, style, onFocus, ...props }: Props) {
  const revealInput = use(RevealInputContext);

  return (
    <TextInput
      {...props}
      onFocus={(event) => {
        revealInput();
        onFocus?.(event);
      }}
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      style={[styles.input, hasError && styles.error, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    fontSize: 16,
    color: colors.text,
  },
  error: {
    borderColor: colors.error,
  },
});
