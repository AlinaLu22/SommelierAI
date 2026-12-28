import { CameraView, useCameraPermissions } from "expo-camera";
import { router, Stack, useIsFocused } from "expo-router";
import { useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { MAX_BOTTLES_PER_ROW } from "@/constants/api";
import { colors, radius, spacing } from "@/constants/theme";
import { pickShelfPhoto, toUsablePhotoUri } from "@/services/camera";
import { topMatchesHref } from "@/utils/topMatchesHref";

/**
 * Our own camera screen: a live preview with a frame to line the shelf up in.
 * The system camera (see `services/camera.ts`) is the fallback when this one
 * can't start.
 */
export default function ShelfCamera() {
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  // Only one camera preview may be active at a time.
  const isFocused = useIsFocused();
  const [isReady, setIsReady] = useState(false);
  const [isTaking, setIsTaking] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function takePhoto() {
    if (!camera.current || !isReady || isTaking) return;
    setIsTaking(true);
    setProblem(undefined);
    try {
      // Full quality: the label text is small.
      const picture = await camera.current.takePictureAsync({ quality: 1 });
      const uri = await toUsablePhotoUri(picture.uri);
      router.replace(topMatchesHref(uri));
    } catch (error) {
      console.warn("Couldn't take the photo", error);
      setProblem("Couldn't take the photo. Try again.");
      setIsTaking(false);
    }
  }

  async function useSystemCamera() {
    try {
      const photo = await pickShelfPhoto("camera");
      if (photo) router.replace(topMatchesHref(photo.uri));
    } catch (error) {
      console.warn("Couldn't open the system camera", error);
      setProblem("Couldn't open the camera on this device.");
    }
  }

  if (!permission) {
    // The answer is still loading.
    return <View style={styles.root} />;
  }

  if (!permission.granted) {
    const canAsk = permission.canAskAgain;
    return (
      <View style={[styles.root, styles.centered]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Icon name="camera-outline" size={48} color={colors.onFilled} />
        <Text style={styles.message}>
          Camera access is needed to photograph the shelf.
        </Text>
        {canAsk ? (
          <AppButton label="Allow camera" onPress={requestPermission} />
        ) : Platform.OS !== "web" ? (
          <AppButton
            label="Open Settings"
            onPress={() => Linking.openSettings()}
          />
        ) : null}
        <AppButton
          label="Back"
          variant="text"
          onPress={() => router.back()}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />
      {isFocused ? (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          onCameraReady={() => setIsReady(true)}
          onMountError={() => {
            setProblem("The camera couldn't start.");
            setIsReady(false);
          }}
        />
      ) : null}

      {/* The guide only helps to line up the shelf; the whole picture is sent. */}
      <View pointerEvents="none" style={styles.guideArea}>
        <Text style={styles.guideText}>
          Hold the phone level and fit the row of bottles inside the frame
        </Text>
        <View style={styles.frame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>
        <Text style={styles.guideText}>
          Up to {MAX_BOTTLES_PER_ROW} bottles, labels facing the camera
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close camera"
        onPress={() => router.back()}
        style={styles.close}
      >
        <Icon name="close" size={28} color={colors.onFilled} />
      </Pressable>

      <View style={styles.bottom}>
        {problem ? (
          <Text style={styles.problem} accessibilityLiveRegion="polite">
            {problem}
          </Text>
        ) : null}
        {problem && !isReady ? (
          <AppButton
            label="Use the system camera"
            variant="secondary"
            onPress={useSystemCamera}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          accessibilityState={{ disabled: !isReady || isTaking }}
          disabled={!isReady || isTaking}
          onPress={takePhoto}
          style={({ pressed }) => [
            styles.shutter,
            (!isReady || isTaking) && styles.shutterOff,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      </View>
    </View>
  );
}

const CORNER = 28;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    padding: spacing.xl,
  },
  message: {
    color: colors.onFilled,
    textAlign: "center",
    fontSize: 16,
  },
  guideArea: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  guideText: {
    color: colors.onFilled,
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.7)",
    textShadowRadius: 4,
  },
  frame: {
    width: "100%",
    height: "34%",
  },
  corner: {
    position: "absolute",
    width: CORNER,
    height: CORNER,
    borderColor: colors.onFilled,
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: radius.sm },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: radius.sm },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: radius.sm },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: radius.sm },
  close: {
    position: "absolute",
    top: spacing.xl + spacing.lg,
    left: spacing.md,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  bottom: {
    position: "absolute",
    bottom: spacing.xl + spacing.lg,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  problem: {
    color: colors.onFilled,
    textAlign: "center",
    backgroundColor: "rgba(179, 38, 30, 0.85)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: colors.onFilled,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.onFilled,
  },
  shutterOff: {
    opacity: 0.4,
  },
  pressed: {
    transform: [{ scale: 0.92 }],
  },
});
