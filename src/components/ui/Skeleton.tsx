import { StyleSheet, View, type DimensionValue } from "react-native";
import Animated, {
  type CSSAnimationProperties,
} from "react-native-reanimated";

import { colors, radius, spacing } from "@/constants/theme";

type Props = {
  width?: DimensionValue;
  height?: number;
};

/** A single pulsing placeholder bar. */
export function Skeleton({ width = "100%", height = 14 }: Props) {
  return <Animated.View style={[styles.bar, pulse, { width, height }]} />;
}

/** A few bars standing in for a block of text. */
export function SkeletonLines({ lines = 3 }: { lines?: number }) {
  return (
    <View
      style={styles.lines}
      accessible
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
    >
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} width={index === lines - 1 ? "60%" : "100%"} />
      ))}
    </View>
  );
}

// A Reanimated CSS animation. It stays outside StyleSheet.create because
// react-native-web rejects these keys there.
const pulse: CSSAnimationProperties = {
  animationName: {
    from: { opacity: 1 },
    to: { opacity: 0.4 },
  },
  animationDuration: "700ms",
  animationIterationCount: "infinite",
  animationDirection: "alternate",
};

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.skeleton,
    borderRadius: radius.sm,
  },
  lines: {
    gap: spacing.sm,
  },
});
