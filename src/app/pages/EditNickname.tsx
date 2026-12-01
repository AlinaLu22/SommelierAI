import { router, Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";

import { SignedOut } from "@/components/account/SignedOut";
import { NicknameField } from "@/components/auth/NicknameField";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useNicknameAvailability } from "@/hooks/useNicknameAvailability";

export default function EditNickname() {
  const { user, isLoading } = useAuth();

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Edit nickname")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {user ? (
          <NicknameForm key={user.id} current={user.nickname} />
        ) : isLoading ? (
          <LoadingCard failed={false} failedMessage="" />
        ) : (
          <SignedOut />
        )}
      </ScrollView>
    </>
  );
}

function NicknameForm({ current }: { current: string }) {
  const { updateNickname } = useAuth();
  const [nickname, setNickname] = useState(current);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();
  const status = useNicknameAvailability(nickname, current);
  const canSave = status === "available" && nickname !== current;

  async function save() {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    setError(undefined);
    try {
      await updateNickname(nickname);
      if (router.canGoBack()) router.back();
      else router.replace("/pages/Profile");
    } catch (e) {
      console.warn("Couldn't change the nickname", e);
      setError(e instanceof Error ? e.message : "Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <>
      <Card style={shadows.soft}>
        <NicknameField
          value={nickname}
          onChangeText={setNickname}
          status={status}
        />
      </Card>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppButton
        label="Save"
        disabled={!canSave}
        loading={isSaving}
        onPress={save}
        style={styles.button}
      />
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
  error: {
    fontSize: 14,
    color: colors.error,
  },
  button: {
    minHeight: 52,
  },
});
