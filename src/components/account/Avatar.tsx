import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

type Props = {
  nickname: string;
  size?: number;
};

/** A burgundy circle with the first letter of the nickname. */
export function Avatar({ nickname, size = 34 }: Props) {
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text
        style={[styles.letter, { fontSize: size * 0.45 }]}
        allowFontScaling={false}
      >
        {nickname.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  letter: {
    fontWeight: "700",
    color: colors.onFilled,
  },
});
