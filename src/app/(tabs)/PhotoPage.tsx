import { router, useLocalSearchParams } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ActiveSearchChip } from "@/components/search/ActiveSearchChip";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { colors, radius, spacing } from "@/constants/theme";
import { useTasteProfile } from "@/hooks/useTasteProfile";
import { captureShelfPhoto } from "@/services/camera";
import { buildQuery } from "@/services/search";
import type { SearchRequest } from "@/types/search";
import { parseSearchRequest } from "@/utils/scanSearch";
import { topMatchesHref } from "@/utils/topMatchesHref";

export default function Scan() {
  const { search } = useLocalSearchParams<{ search?: string }>();
  const request = parseSearchRequest(search);
  const { profile, failed } = useTasteProfile();
  const isReady = profile !== undefined || failed;

  async function takePhoto() {
    // The saved taste is used when no search was chosen.
    const effective: SearchRequest | undefined =
      request ??
      (profile
        ? { source: "profile", text: profile.text, useProfile: true }
        : undefined);
    const query = effective ? buildQuery(effective, profile) : "";
    console.log("[scan] query:", query || "(none)");

    // TODO: Send the query to POST /scan together with the photo.
    const photo = await captureShelfPhoto();
    // `navigate` so that a double tap doesn't open the screen twice.
    router.navigate(topMatchesHref(photo.uri));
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
          <Text style={styles.hint}>Camera preview coming soon</Text>
        </View>
      </View>

      {/** Button to make a photo */}
      <View style={styles.buttonContainer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          accessibilityState={{ disabled: !isReady }}
          disabled={!isReady}
          onPress={takePhoto}
          style={({ pressed }) => [
            styles.photoButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Icon name="camera" size={30} color={colors.onFilled} />
        </Pressable>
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
    paddingBottom: spacing.xl,
  },
});
