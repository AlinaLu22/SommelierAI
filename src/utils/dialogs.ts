import { Alert, Platform } from "react-native";

type Confirmation = {
  title: string;
  message?: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export function confirmAction({
  title,
  message,
  confirmLabel,
  onConfirm,
}: Confirmation) {
  // Alert does nothing on web.
  if (Platform.OS === "web") {
    if (window.confirm([title, message].filter(Boolean).join("\n"))) {
      onConfirm();
    }
    return;
  }

  Alert.alert(
    title,
    message,
    [
      { text: "Cancel", style: "cancel" },
      { text: confirmLabel, style: "destructive", onPress: onConfirm },
    ],
    { cancelable: true },
  );
}

/** Logs a failed save and tells the user. */
export function reportSaveError(title: string) {
  return (error: unknown) => {
    console.warn(title, error);
    Alert.alert(title, "Please try again.");
  };
}
