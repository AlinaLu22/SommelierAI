import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, View, type TextInputInstance } from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { FormInput } from "@/components/auth/FormInput";
import { NicknameField } from "@/components/auth/NicknameField";
import {
  useSignUp,
  type PendingContact,
} from "@/components/auth/SignUpContext";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { colors, shadows, spacing } from "@/constants/theme";
import { useNicknameAvailability } from "@/hooks/useNicknameAvailability";
import { createAccount } from "@/services/auth";
import { checkBirthDate, type BirthDateCheck } from "@/utils/birthDate";
import { replaceFlow } from "@/utils/replaceFlow";

const BIRTH_DATE_ERRORS: Record<BirthDateCheck["status"], string> = {
  incomplete: "Enter your date of birth.",
  invalid: "Enter a real date.",
  future: "The date can't be in the future.",
  underage: "Sorry, SommelierAI is only for people aged 18 and over.",
  ok: "",
};

const digitsOnly = (text: string) => text.replace(/\D/g, "");

export default function CreateProfile() {
  const { pending } = useSignUp();
  // Opened directly, or after the app reloaded.
  if (!pending) return <Redirect href="/sign-up" />;
  return <ProfileForm contact={pending} />;
}

function ProfileForm({ contact }: { contact: PendingContact }) {
  const [nickname, setNickname] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [isDateTouched, setIsDateTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const monthInput = useRef<TextInputInstance>(null);
  const yearInput = useRef<TextInputInstance>(null);

  const nicknameStatus = useNicknameAvailability(nickname);
  const date = checkBirthDate(day, month, year);
  const canCreate = nicknameStatus === "available" && date.status === "ok";
  // A finished date is judged at once; an unfinished one only after leaving it.
  const showDateError =
    date.status !== "ok" && (date.status !== "incomplete" || isDateTouched);

  async function create() {
    if (!canCreate || date.status !== "ok" || isSaving) return;
    setIsSaving(true);
    setSaveError(undefined);
    try {
      await createAccount({
        method: contact.method,
        value: contact.value,
        nickname,
        birthDate: date.birthDate,
      });
      replaceFlow({ pathname: "/Searching", params: { welcome: nickname } });
    } catch (error) {
      console.warn("Couldn't create the account", error);
      setSaveError(
        error instanceof Error ? error.message : "Please try again.",
      );
      setIsSaving(false);
    }
  }

  return (
    <AuthScreen step={3}>
      <Card style={shadows.soft}>
        <Text style={styles.title} accessibilityRole="header">
          About you
        </Text>

        <NicknameField
          value={nickname}
          onChangeText={setNickname}
          status={nicknameStatus}
        />

        <Text style={styles.label}>Date of birth</Text>
        <View style={styles.dateRow}>
          <FormInput
            accessibilityLabel="Day of birth"
            placeholder="DD"
            keyboardType="number-pad"
            autoComplete="birthdate-day"
            maxLength={2}
            value={day}
            onChangeText={(text) => {
              const digits = digitsOnly(text);
              setDay(digits);
              if (digits.length === 2) monthInput.current?.focus();
            }}
            hasError={showDateError}
            style={styles.dayMonth}
          />
          <FormInput
            ref={monthInput}
            accessibilityLabel="Month of birth"
            placeholder="MM"
            keyboardType="number-pad"
            autoComplete="birthdate-month"
            maxLength={2}
            value={month}
            onChangeText={(text) => {
              const digits = digitsOnly(text);
              setMonth(digits);
              if (digits.length === 2) yearInput.current?.focus();
            }}
            hasError={showDateError}
            style={styles.dayMonth}
          />
          <FormInput
            ref={yearInput}
            accessibilityLabel="Year of birth"
            placeholder="YYYY"
            keyboardType="number-pad"
            autoComplete="birthdate-year"
            maxLength={4}
            value={year}
            onChangeText={(text) => setYear(digitsOnly(text))}
            onBlur={() => setIsDateTouched(true)}
            hasError={showDateError}
            style={styles.year}
          />
        </View>
        {showDateError ? (
          <Text
            style={[styles.message, styles.error]}
            accessibilityLiveRegion="polite"
          >
            {BIRTH_DATE_ERRORS[date.status]}
          </Text>
        ) : null}
        <Text style={styles.helper}>
          {"We only use this to confirm you're 18 or older."}
        </Text>
      </Card>

      {saveError ? (
        <Text style={[styles.message, styles.error]}>{saveError}</Text>
      ) : null}
      <AppButton
        label="Create account"
        disabled={!canCreate}
        loading={isSaving}
        onPress={create}
        style={styles.button}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  dateRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  dayMonth: {
    flex: 1,
    minWidth: 0,
    textAlign: "center",
  },
  year: {
    flex: 1.6,
    minWidth: 0,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
  },
  error: {
    color: colors.error,
  },
  helper: {
    fontSize: 13,
    color: colors.textMuted,
  },
  button: {
    minHeight: 52,
  },
});
