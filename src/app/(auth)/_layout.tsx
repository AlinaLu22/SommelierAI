import { Stack } from "expo-router";

import { SignUpProvider } from "@/components/auth/SignUpContext";
import { colors } from "@/constants/theme";

export default function AuthLayout() {
  return (
    <SignUpProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </SignUpProvider>
  );
}
