import * as ImagePicker from "expo-image-picker";

import type { ShelfPhoto } from "@/types/match";

export type PhotoSource = "camera" | "library";

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  // Full resolution: label text is small. Slightly compressed to upload faster.
  quality: 0.9,
};

export class CameraPermissionError extends Error {
  constructor(readonly canAskAgain: boolean) {
    super("Camera access is needed to take a photo.");
  }
}

/** Resolves with `null` if the user cancels. */
export async function pickShelfPhoto(
  source: PhotoSource,
): Promise<ShelfPhoto | null> {
  // The system photo library needs no permission; the camera does.
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new CameraPermissionError(permission.canAskAgain);
    }
  }

  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync(OPTIONS)
      : await ImagePicker.launchImageLibraryAsync(OPTIONS);

  return result.canceled ? null : { uri: result.assets[0].uri };
}

/**
 * On the web the camera returns the picture as a long base64 text; a short
 * blob address is easier to pass between screens. Elsewhere it is a file
 * path and stays as it is.
 */
export async function toUsablePhotoUri(uri: string): Promise<string> {
  if (!uri.startsWith("data:")) return uri;
  const blob = await (await fetch(uri)).blob();
  return URL.createObjectURL(blob);
}
