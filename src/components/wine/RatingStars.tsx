import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

type Props = {
  /** 0–5. Fractions fill part of a star. */
  rating: number;
  size?: number;
};

export function RatingStars({ rating, size = 18 }: Props) {
  const glyphStyle = {
    width: size,
    fontSize: size,
    lineHeight: size * 1.2,
  };

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Rated ${rating.toFixed(1)} out of 5`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.min(Math.max(rating - index, 0), 1);
        return (
          <View key={index}>
            <Text
              allowFontScaling={false}
              style={[styles.glyph, styles.emptyGlyph, glyphStyle]}
            >
              ★
            </Text>
            {/* Accent star on top, clipped to the filled fraction. */}
            <View style={[styles.clip, { width: size * fill }]}>
              <Text
                allowFontScaling={false}
                style={[styles.glyph, styles.filledGlyph, glyphStyle]}
              >
                ★
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 2,
  },
  glyph: {
    textAlign: "center",
  },
  emptyGlyph: {
    color: colors.border,
  },
  filledGlyph: {
    color: colors.accent,
  },
  clip: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
});
