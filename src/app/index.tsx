// import { StyleSheet, Text, View } from "react-native";
// import OneBottleInfo from "./pages/OneBottleInfo";
// import PhotoPage from "./pages/PhotoPage";

// export default function Index() {
//   return (
//     <View style={styles.container}>
//       <Text>Edit src/app/index.tsx to edit this screen.</Text>
//       <PhotoPage></PhotoPage>
//       <OneBottleInfo></OneBottleInfo>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });


import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/hooks/useAuth";
import { reportSaveError } from "@/utils/dialogs";
import { replaceFlow } from "@/utils/replaceFlow";

export default function Index() {
  const { signOut } = useAuth();

  async function signOutAndRestart() {
    try {
      await signOut();
      replaceFlow("/sign-up");
    } catch (error) {
      reportSaveError("Couldn't sign out")(error);
    }
  }

  return (
    <View style={styles.container}>
      <Link href="/pages/OneBottleInfo" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open OneBottleInfo</Text>
        </Pressable>
      </Link>

      <Link href="/PhotoPage" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open Scan</Text>
        </Pressable>
      </Link>

      <Link href="/pages/YourBottle" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open Your bottle</Text>
        </Pressable>
      </Link>

      <Link href="/PurchaseHistory" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open Purchase history</Text>
        </Pressable>
      </Link>

      <Link href="/pages/Profile" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open My profile</Text>
        </Pressable>
      </Link>

      <Link href="/pages/Settings" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open Settings</Text>
        </Pressable>
      </Link>

      <Link href="/sign-up" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Open Sign up</Text>
        </Pressable>
      </Link>

      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={signOutAndRestart}
      >
        <Text style={styles.buttonText}>Sign out (dev)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  button: { backgroundColor: "#7B1E3A", paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
