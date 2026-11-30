import { Pressable, StyleSheet } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/constants/theme";

type Props = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  selected?: boolean;
  size?: number;
  color?: string;
};

/** A 48 px touch target around an icon. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  selected,
  size = 24,
  color = colors.accent,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name={icon} size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
});
