import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { shadows } from "@/constants/theme";

/** Shown on account pages when nobody is signed in. */
export function SignedOut() {
  return (
    <Card style={shadows.soft}>
      <EmptyText>{"You're not signed in."}</EmptyText>
      <AppButton
        label="Sign up"
        onPress={() => router.push("/sign-up")}
        style={styles.button}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
  },
});
