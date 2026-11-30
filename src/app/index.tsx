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

export default function Index() {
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  button: { backgroundColor: "#7B1E3A", paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
