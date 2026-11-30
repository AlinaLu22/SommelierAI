import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { EmptyText } from "@/components/ui/Card";
import { colors, radius } from "@/constants/theme";
import { shelfPhotoSource } from "@/services/camera";
import type { WineMatch } from "@/types/match";

const MAX_HEIGHT = 260;

type Props = {
  uri: string;
  /** In ranking order; the first one is numbered 1. */
  matches: WineMatch[];
};

/** The shelf photo, with the matched bottles outlined and numbered. */
export function ShelfPreview({ uri, matches }: Props) {
  // Width ÷ height of the photo, known once it has loaded.
  const [aspectRatio, setAspectRatio] = useState<number>();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <EmptyText>Couldn’t show the photo.</EmptyText>;
  }

  const shape = aspectRatio ?? 4 / 3;

  return (
    // The frame has the photo's own shape, so box fractions line up with it.
    <View
      style={[
        styles.frame,
        { aspectRatio: shape, maxWidth: MAX_HEIGHT * shape },
      ]}
    >
      <Image
        source={shelfPhotoSource(uri)}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        accessibilityLabel="Your shelf photo"
        onLoad={({ source }) => {
          if (source.height > 0) {
            setAspectRatio(source.width / source.height);
          }
        }}
        onError={() => setFailed(true)}
      />
      {aspectRatio
        ? matches.map(({ id, bbox }, index) =>
            bbox ? (
              <View
                key={id}
                style={[
                  styles.box,
                  {
                    left: `${bbox.x * 100}%`,
                    top: `${bbox.y * 100}%`,
                    width: `${bbox.width * 100}%`,
                    height: `${bbox.height * 100}%`,
                  },
                ]}
              >
                <Text style={styles.number} maxFontSizeMultiplier={1.2}>
                  {index + 1}
                </Text>
              </View>
            ) : null,
          )
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: radius.sm,
    backgroundColor: colors.skeleton,
  },
  box: {
    position: "absolute",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.accent,
    borderRadius: radius.sm,
    backgroundColor: "rgba(123, 30, 58, 0.3)",
  },
  number: {
    minWidth: 24,
    marginTop: 4,
    overflow: "hidden",
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    color: colors.onFilled,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 24,
    textAlign: "center",
  },
});
