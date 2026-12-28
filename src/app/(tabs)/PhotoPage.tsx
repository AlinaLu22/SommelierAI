import { router, useLocalSearchParams } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { ActiveSearchChip } from "@/components/search/ActiveSearchChip";
import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { MAX_BOTTLES_PER_ROW } from "@/constants/api";
import { colors, radius, spacing } from "@/constants/theme";
import { useTasteProfile } from "@/hooks/useTasteProfile";
import {
  CameraPermissionError,
  pickShelfPhoto,
  type PhotoSource,
} from "@/services/camera";
import { buildQuery } from "@/services/search";
import type { SearchRequest } from "@/types/search";
import { parseSearchRequest } from "@/utils/scanSearch";
import { topMatchesHref } from "@/utils/topMatchesHref";

export default function Scan() {
  const { search } = useLocalSearchParams<{ search?: string }>();
  const request = parseSearchRequest(search);
  const { profile, failed } = useTasteProfile();
  const isReady = profile !== undefined || failed;

  const [problem, setProblem] = useState<{
    message: string;
    showSettings?: boolean;
  }>();
  // Stops a second tap while the camera or gallery is opening.
  const isPicking = useRef(false);

  function openCamera() {
    setProblem(undefined);
    router.push("/pages/ShelfCamera");
  }

  async function addPhoto(source: PhotoSource) {
    // The saved taste is used when no search was chosen.
    const effective: SearchRequest | undefined =
      request ??
      (profile
        ? { source: "profile", text: profile.text, useProfile: true }
        : undefined);
    const query = effective ? buildQuery(effective, profile) : "";
    console.log("[scan] query:", query || "(none)");

    // TODO: Send the query with the photo once the server can rank by taste.
    // On web a cancelled file dialog never answers, so don't lock there.
    if (isPicking.current) return;
    isPicking.current = Platform.OS !== "web";
    setProblem(undefined);
    try {
      const photo = await pickShelfPhoto(source);
      if (photo) router.navigate(topMatchesHref(photo.uri));
    } catch (error) {
      console.warn("Couldn't get a photo", error);
      if (error instanceof CameraPermissionError) {
        setProblem({
          message: error.message,
          showSettings: !error.canAskAgain && Platform.OS !== "web",
        });
      } else {
        setProblem({
          message:
            source === "camera"
              ? "Couldn't open the camera on this device."
              : "Couldn't open the photo library.",
        });
      }
    } finally {
      isPicking.current = false;
    }
  }

  return (
    <View style={styles.root}>
      {/* Shortcut back to the button menu, in development builds only. It's on
          the left because Expo Go's floating button covers the right. */}
      {__DEV__ ? (
        <Tabs.Screen
          options={{
            headerLeft: () => (
              <IconButton
                icon="construct-outline"
                accessibilityLabel="Developer menu"
                onPress={() => router.dismissTo("/")}
              />
            ),
          }}
        />
      ) : null}

      {request ? (
        <ActiveSearchChip
          text={request.text || buildQuery(request, profile) || "My taste"}
          onClear={() => router.setParams({ search: undefined })}
        />
      ) : null}

      <View style={styles.container}>
        <View style={styles.photoWindow}>
          <Icon name="wine-outline" size={56} color={colors.accent} />
          <Text style={styles.hint}>
            Photograph the shelf straight on, close enough to read the labels
          </Text>
        </View>
        <Text style={styles.limit}>
          Up to {MAX_BOTTLES_PER_ROW} bottles in a row. If there are more, only
          the central part of the photo is read.
        </Text>
        {problem ? (
          <Text style={styles.problem} accessibilityLiveRegion="polite">
            {problem.message}
          </Text>
        ) : null}
        {problem?.showSettings ? (
          <AppButton
            label="Open Settings"
            variant="secondary"
            onPress={() => Linking.openSettings()}
          />
        ) : null}
      </View>

      {/** Button to make a photo */}
      <View style={styles.buttonContainer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          accessibilityState={{ disabled: !isReady }}
          disabled={!isReady}
          onPress={openCamera}
          style={({ pressed }) => [
            styles.photoButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Icon name="camera" size={30} color={colors.onFilled} />
        </Pressable>
        <AppButton
          label="Choose from gallery"
          icon="images-outline"
          variant="text"
          disabled={!isReady}
          onPress={() => addPhoto("library")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  photoWindow: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.accent,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    padding: 20,
    width: 280,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },

  hint: {
    color: colors.textMuted,
    textAlign: "center",
  },

  limit: {
    marginTop: spacing.md,
    color: colors.textMuted,
    textAlign: "center",
  },

  problem: {
    marginVertical: spacing.md,
    color: colors.error,
    textAlign: "center",
  },

  photoButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonPressed: {
    transform: [{ scale: 0.85 }],
  },

  buttonContainer: {
    alignItems: "center",
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
});
