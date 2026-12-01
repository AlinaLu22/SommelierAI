import { use, useEffect, useState, type Ref } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { RevealInputContext } from "@/components/auth/AuthScreen";
import { CODE_LENGTH } from "@/constants/auth";
import { colors, radius, spacing } from "@/constants/theme";

type Props = {
  ref?: Ref<TextInputInstance>;
  value: string;
  onChange: (code: string) => void;
  hasError: boolean;
  editable: boolean;
  /** Increase to shake the boxes. */
  shakeCount: number;
};

/**
 * Six digit boxes drawn under one invisible text field, so that pasting and SMS
 * autofill work.
 */
export function CodeInput({
  ref,
  value,
  onChange,
  hasError,
  editable,
  shakeCount,
}: Props) {
  const [isFocused, setIsFocused] = useState(false);
  const revealInput = use(RevealInputContext);
  const offset = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  useEffect(() => {
    if (shakeCount === 0) return;
    const move = (to: number) => withTiming(to, { duration: 50 });
    offset.set(
      withSequence(move(-10), move(10), move(-8), move(8), move(-4), move(0)),
    );
  }, [shakeCount, offset]);

  // The next box to fill, or the last one once the code is complete.
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <Animated.View style={shake}>
      <View style={styles.boxes}>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <View
            key={index}
            accessible
            accessibilityLabel={`Digit ${index + 1} of ${CODE_LENGTH}`}
            accessibilityValue={{ text: value[index] ?? "empty" }}
            style={[
              styles.box,
              isFocused && index === activeIndex && styles.activeBox,
              hasError && styles.errorBox,
            ]}
          >
            <Text
              style={[styles.digit, hasError && styles.errorDigit]}
              maxFontSizeMultiplier={1.3}
            >
              {value[index]}
            </Text>
          </View>
        ))}
        {/* After the boxes, so it lies on top and receives every tap. */}
        <TextInput
          ref={ref}
          accessibilityLabel="6-digit code"
          autoFocus
          autoComplete="sms-otp"
          textContentType="oneTimeCode"
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          autoCorrect={false}
          spellCheck={false}
          caretHidden
          cursorColor="transparent"
          selectionColor="transparent"
          selectionHandleColor="transparent"
          underlineColorAndroid="transparent"
          editable={editable}
          value={value}
          // Keeps the unseen cursor at the end, wherever the tap lands, so that
          // Backspace always removes the last digit.
          selection={{ start: value.length, end: value.length }}
          onChangeText={(text) =>
            onChange(text.replace(/\D/g, "").slice(0, CODE_LENGTH))
          }
          onFocus={() => {
            setIsFocused(true);
            revealInput();
          }}
          onBlur={() => setIsFocused(false)}
          style={styles.input}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  boxes: {
    position: "relative",
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
  },
  box: {
    flex: 1,
    maxWidth: 52,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
  },
  activeBox: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  errorBox: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  digit: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  errorDigit: {
    color: colors.error,
  },
  // Covers the whole row, but must never be seen.
  input: {
    ...StyleSheet.absoluteFill,
    // Not 0: iOS stops delivering taps to a view below 0.01.
    opacity: 0.01,
    color: "transparent",
    backgroundColor: "transparent",
    fontSize: 1,
    padding: 0,
    borderWidth: 0,
    // Web would draw a focus ring around the field.
    outlineWidth: 0,
  },
});
