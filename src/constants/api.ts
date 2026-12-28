import Constants from "expo-constants";
import { Platform } from "react-native";

const PORT = 8000;

/**
 * Where the recognition service may be, most likely first. Set
 * EXPO_PUBLIC_API_URL in `.env.local` to use one address only; otherwise it is
 * assumed to run on the same computer as the Expo dev server.
 */
function findApiUrls(): string[] {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return [configured.replace(/\/+$/, "")];

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  const isLocal = !host || host === "localhost" || host === "127.0.0.1";
  if (!isLocal) return [`http://${host}:${PORT}`];
  if (Platform.OS !== "android") return [`http://localhost:${PORT}`];

  return [
    // The Android emulator's address for the computer. Android 17 may block it
    // as "local network"...
    `http://10.0.2.2:${PORT}`,
    // ...then this one works, after `adb reverse tcp:8000 tcp:8000`.
    `http://127.0.0.1:${PORT}`,
  ];
}

export const API_URLS = findApiUrls();

/** The server reads only the central bottles of a longer row. */
export const MAX_BOTTLES_PER_ROW = 12;

/** A blocked address doesn't refuse the connection, it just never answers. */
export const PROBE_TIMEOUT_MS = 3000;

/** A crowded shelf takes a while to analyse on an ordinary computer. */
export const SCAN_TIMEOUT_MS = 4 * 60 * 1000;
