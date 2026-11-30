import { Image } from "expo-image";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Skeleton } from "@/components/ui/Skeleton";
import { colors, radius, spacing } from "@/constants/theme";
import type { AsyncState } from "@/types/asyncState";
import type { Wine } from "@/types/wine";

// Leaves room for the wine name below the photo on small phones.
const PHOTO_HEIGHT = 320;

/** Shows the bottle picture from the internet, using the URL in the wine data. */
export function BottlePhoto({ state }: { state: AsyncState<Wine> }) {
  if (state.status === "loading") {
    return <Skeleton height={PHOTO_HEIGHT} />;
  }

  const uri = state.status === "loaded" ? state.data.imageUri : undefined;
  if (!uri) {
    return <NoPhoto />;
  }

  // The key resets the download state when the URL changes.
  return <RemotePhoto key={uri} uri={uri} />;
}

function RemotePhoto({ uri }: { uri: string }) {
  const [download, setDownload] = useState<"loading" | "done" | "failed">(
    "loading",
  );

  if (download === "failed") {
    return <NoPhoto />;
  }

  return (
    <View style={styles.frame}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        transition={200}
        accessibilityLabel="Photo of the wine bottle"
        onLoad={() => setDownload("done")}
        onError={() => setDownload("failed")}
      />
      {download === "loading" ? (
        <ActivityIndicator color={colors.accent} />
      ) : null}
    </View>
  );
}

function NoPhoto() {
  return (
    <View style={[styles.frame, styles.placeholder]}>
      <Text style={styles.placeholderIcon}>🍷</Text>
      <Text style={styles.placeholderText}>No photo available</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: PHOTO_HEIGHT,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    backgroundColor: colors.accentSoft,
    gap: spacing.md,
  },
  placeholderIcon: {
    fontSize: 48,
  },
  placeholderText: {
    fontSize: 16,
    color: colors.textMuted,
  },
});
