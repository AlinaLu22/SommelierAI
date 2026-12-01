import { Stack } from "expo-router";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    // Required by the swipe gesture in Purchase history.
    <GestureHandlerRootView style={styles.root}>
      <Stack>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="(tabs)"
          // The title is only used as the back button label on iOS.
          options={{ headerShown: false, title: "Back" }}
        />
        <Stack.Screen
          name="(auth)"
          options={{ headerShown: false, title: "Back" }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
