import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius } from "@/constants/theme";

/**
 * Bottle picture from the internet. A burgundy "Wine Bottle" placeholder shows
 * underneath while it loads, or if it can't be loaded.
 */
export function MatchThumbnail({ uri }: { uri?: string }) {
  return (
    <View style={styles.frame}>
      <Text style={styles.label} allowFontScaling={false}>
        Wine Bottle
      </Text>
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessibilityLabel="Bottle photo"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 56,
    height: 84,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    color: colors.onFilled,
  },
});
