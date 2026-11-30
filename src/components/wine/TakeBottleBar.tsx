import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors, spacing } from "@/constants/theme";

type Props = {
  disabled?: boolean;
  onPress: () => void;
};

/** Bar pinned under the page content with the main action. */
export function TakeBottleBar({ disabled, onPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + spacing.md }]}>
      <AppButton
        label="I'll take this bottle"
        disabled={disabled}
        onPress={onPress}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  button: {
    width: "100%",
    maxWidth: 568,
    minHeight: 52,
    alignSelf: "center",
  },
});
