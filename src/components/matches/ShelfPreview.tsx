import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { EmptyText } from "@/components/ui/Card";
import { colors, radius } from "@/constants/theme";
import type { ScannedBottle } from "@/types/match";

const MAX_HEIGHT = 420;

export const STATUS_COLORS: Record<ScannedBottle["status"], string> = {
  recognized: colors.kosher,
  uncertain: "#B36B00",
  not_recognized: colors.notKosher,
};

type Props = {
  uri: string;
  bottles: ScannedBottle[];
};

/** The shelf photo with every found bottle outlined and numbered. */
export function ShelfPreview({ uri, bottles }: Props) {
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
        source={{ uri }}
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
        ? bottles.map(({ index, bbox, status }) => (
            <View
              key={index}
              style={[
                styles.box,
                {
                  borderColor: STATUS_COLORS[status],
                  left: `${bbox.x * 100}%`,
                  top: `${bbox.y * 100}%`,
                  width: `${bbox.width * 100}%`,
                  height: `${bbox.height * 100}%`,
                },
              ]}
            >
              {/* Unrecognised bottles aren't numbered, to keep the photo clear. */}
              {status === "not_recognized" ? null : (
                <Text
                  style={[
                    styles.number,
                    { backgroundColor: STATUS_COLORS[status] },
                  ]}
                  allowFontScaling={false}
                >
                  {index}
                </Text>
              )}
            </View>
          ))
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
    borderWidth: 1.5,
    borderRadius: 4,
  },
  number: {
    minWidth: 16,
    overflow: "hidden",
    borderRadius: radius.pill,
    color: colors.onFilled,
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 16,
    textAlign: "center",
  },
});
