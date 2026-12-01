import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PersonalInfoCard } from "@/components/account/PersonalInfoCard";
import { ProfileCard } from "@/components/account/ProfileCard";
import { SignedOut } from "@/components/account/SignedOut";
import { StatTiles } from "@/components/account/StatTiles";
import { TasteSummaryCard } from "@/components/account/TasteSummaryCard";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Snackbar } from "@/components/ui/Snackbar";
import { screenHeaderOptions } from "@/constants/header";
import { colors, spacing } from "@/constants/theme";
import { useProfile } from "@/hooks/useProfile";

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { user, isLoading, bottleCount, favoriteCount, taste } = useProfile();
  // Increases with each tap, so the message's timer starts again. 0 hides it.
  const [lockedTap, setLockedTap] = useState(0);

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("My profile")} />
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + spacing.xl },
          ]}
        >
          {user ? (
            <>
              <ProfileCard user={user} />
              <StatTiles
                bottleCount={bottleCount}
                favoriteCount={favoriteCount}
              />
              <TasteSummaryCard taste={taste} />
              <SectionTitle>Personal info</SectionTitle>
              <PersonalInfoCard
                user={user}
                onPressBirthDate={() => setLockedTap((count) => count + 1)}
              />
            </>
          ) : isLoading ? (
            <LoadingCard failed={false} failedMessage="" />
          ) : (
            <SignedOut />
          )}
        </ScrollView>
        {lockedTap > 0 ? (
          <Snackbar
            key={lockedTap}
            message="Date of birth can't be changed."
            onDismiss={() => setLockedTap(0)}
          />
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
});
