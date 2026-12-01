import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { FormInput } from "@/components/auth/FormInput";
import { SegmentedControl } from "@/components/auth/SegmentedControl";
import { useSignUp } from "@/components/auth/SignUpContext";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { DEFAULT_COUNTRY_CODE } from "@/constants/auth";
import { colors, shadows, spacing } from "@/constants/theme";
import type { ContactMethod } from "@/types/auth";
import { normalizeEmail, normalizePhone } from "@/utils/contact";
import { reportSaveError } from "@/utils/dialogs";

const METHODS: { value: ContactMethod; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
];

function openLegalPage(page: "terms" | "privacy") {
  router.push({ pathname: "/pages/ExtraPlaceholder", params: { extra: page } });
}

export default function SignUp() {
  const { sendCode } = useSignUp();
  const [method, setMethod] = useState<ContactMethod>("email");
  // Both are kept, so switching doesn't lose what was typed.
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [phone, setPhone] = useState("");
  // An error shows only after the field was left or submitted.
  const [touched, setTouched] = useState({ email: false, phone: false });
  const [isSending, setIsSending] = useState(false);

  const value =
    method === "email"
      ? normalizeEmail(email)
      : normalizePhone(countryCode, phone);

  let error: string | undefined;
  if (touched[method] && !value) {
    if (method === "email") error = "Enter a valid email address.";
    else if (countryCode.replace("+", "") === "972") {
      error = "Enter a mobile number like 050-123-4567.";
    } else error = "Enter a country code and a phone number of 6–14 digits.";
  }

  const markTouched = () =>
    setTouched((current) => ({ ...current, [method]: true }));

  async function submit() {
    markTouched();
    if (!value || isSending) return;
    setIsSending(true);
    try {
      await sendCode(method, value);
      router.push("/verify");
    } catch (e) {
      reportSaveError("Couldn't send the code")(e);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <AuthScreen step={1}>
      <View style={styles.intro}>
        <Text style={styles.appName} accessibilityRole="header">
          SommelierAI
        </Text>
        <Text style={styles.tagline}>
          Scan a wine shelf.{"\n"}Get the bottle that fits you.
        </Text>
      </View>

      <Card style={shadows.soft}>
        <SegmentedControl
          options={METHODS}
          selected={method}
          onSelect={setMethod}
        />

        {method === "email" ? (
          <FormInput
            key="email"
            accessibilityLabel="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            returnKeyType="go"
            value={email}
            onChangeText={setEmail}
            onBlur={markTouched}
            onSubmitEditing={submit}
            hasError={Boolean(error)}
          />
        ) : (
          <View style={styles.phoneRow}>
            <FormInput
              key="country"
              accessibilityLabel="Country code"
              keyboardType="phone-pad"
              autoComplete="tel-country-code"
              maxLength={4}
              value={countryCode}
              onChangeText={setCountryCode}
              style={styles.countryCode}
            />
            <FormInput
              key="phone"
              accessibilityLabel="Phone number"
              placeholder="050-123-4567"
              keyboardType="phone-pad"
              autoComplete="tel"
              returnKeyType="go"
              value={phone}
              onChangeText={setPhone}
              onBlur={markTouched}
              onSubmitEditing={submit}
              hasError={Boolean(error)}
              style={styles.phone}
            />
          </View>
        )}

        {method === "phone" && value ? (
          <Text style={styles.normalized}>{value}</Text>
        ) : null}
        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
      </Card>

      <View>
        <AppButton
          label="Continue"
          disabled={!value}
          loading={isSending}
          onPress={submit}
          style={styles.button}
        />
        <Text style={[styles.legal, styles.legalText]}>
          {
            "We'll send you a 6-digit code.\nBy continuing you agree to our"
          }
        </Text>
        <View style={styles.links}>
          <Pressable
            accessibilityRole="link"
            onPress={() => openLegalPage("terms")}
            style={styles.link}
          >
            <Text style={styles.linkLabel}>Terms of Use</Text>
          </Pressable>
          <Text style={styles.legal}>and</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => openLegalPage("privacy")}
            style={styles.link}
          >
            <Text style={styles.linkLabel}>Privacy Policy</Text>
          </Pressable>
        </View>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  appName: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.accent,
  },
  tagline: {
    fontSize: 17,
    lineHeight: 24,
    color: colors.text,
  },
  phoneRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  countryCode: {
    width: 80,
    textAlign: "center",
  },
  phone: {
    flex: 1,
    // Lets the field shrink on narrow screens.
    minWidth: 0,
  },
  normalized: {
    fontSize: 14,
    color: colors.textMuted,
  },
  error: {
    fontSize: 14,
    color: colors.error,
  },
  button: {
    minHeight: 52,
  },
  legal: {
    fontSize: 13,
    color: colors.textMuted,
  },
  legalText: {
    marginTop: spacing.md,
    textAlign: "center",
  },
  links: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.sm,
  },
  link: {
    minHeight: 44,
    justifyContent: "center",
  },
  linkLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.accent,
    textDecorationLine: "underline",
  },
});
