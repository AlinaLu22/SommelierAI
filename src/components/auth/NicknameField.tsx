import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FormInput } from "@/components/auth/FormInput";
import { NICKNAME_MAX_LENGTH } from "@/constants/auth";
import { colors, spacing } from "@/constants/theme";
import type { NicknameStatus } from "@/hooks/useNicknameAvailability";

type Props = {
  value: string;
  onChangeText: (nickname: string) => void;
  /** From `useNicknameAvailability`. */
  status: NicknameStatus;
};

/** The nickname input and its message, used at sign-up and when renaming. */
export function NicknameField({ value, onChangeText, status }: Props) {
  // A format error shows only after the field has been left.
  const [isTouched, setIsTouched] = useState(false);
  const showFormatError = status === "invalid" && isTouched;

  let message = "";
  let color = colors.textMuted;
  if (status === "available") {
    message = "Available";
    color = colors.kosher;
  } else if (status === "taken") {
    message = "This nickname is taken";
    color = colors.error;
  } else if (status === "checking") {
    message = "Checking…";
  } else if (showFormatError) {
    message = "Use 3–20 letters, digits, _ or . and start with a letter.";
    color = colors.error;
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Nickname</Text>
      <FormInput
        accessibilityLabel="Nickname"
        placeholder="e.g. wine.lover"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        maxLength={NICKNAME_MAX_LENGTH}
        value={value}
        onChangeText={onChangeText}
        onBlur={() => setIsTouched(true)}
        hasError={status === "taken" || showFormatError}
      />
      {message ? (
        <Text
          style={[styles.message, { color }]}
          accessibilityLiveRegion="polite"
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.md,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  message: {
    fontSize: 14,
  },
});
