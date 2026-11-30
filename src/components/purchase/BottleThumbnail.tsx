import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { colors, radius } from "@/constants/theme";

type Props = {
  uri?: string;
  width?: number;
};

/** Small bottle picture. The wine icon shows if there is no picture. */
export function BottleThumbnail({ uri, width = 56 }: Props) {
  return (
    <View style={[styles.frame, { width, height: width * 1.5 }]}>
      <Icon name="wine" size={width * 0.5} color={colors.onFilled} />
      {uri ? (
        <Image
          source={{ uri }}
          style={[StyleSheet.absoluteFill, styles.image]}
          contentFit="contain"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    backgroundColor: colors.accent,
  },
});
