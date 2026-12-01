import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { CodeInput } from "@/components/auth/CodeInput";
import {
  useSignUp,
  type PendingContact,
} from "@/components/auth/SignUpContext";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { CODE_LENGTH, RESEND_DELAY_MS } from "@/constants/auth";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import { signIn, verifyCode } from "@/services/auth";
import type { VerifyResult } from "@/types/auth";
import { maskContact } from "@/utils/contact";
import { reportSaveError } from "@/utils/dialogs";
import { replaceFlow } from "@/utils/replaceFlow";

type Problem = Exclude<VerifyResult, { status: "ok" }>;

function describe(problem: Problem): string {
  switch (problem.status) {
    case "wrong": {
      const { attemptsLeft } = problem;
      return `Wrong code. ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} left.`;
    }
    case "expired":
      return "This code has expired.";
    case "locked":
      return "Too many attempts. Request a new code.";
  }
}

/** Seconds until another code may be requested. */
function useResendCountdown(sentAt: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.ceil((sentAt + RESEND_DELAY_MS - now) / 1000);
  return Math.min(Math.max(seconds, 0), RESEND_DELAY_MS / 1000);
}

export default function Verify() {
  const { pending } = useSignUp();
  // Opened directly, or after the app reloaded.
  if (!pending) return <Redirect href="/sign-up" />;
  return <VerifyForm pending={pending} />;
}

function VerifyForm({ pending }: { pending: PendingContact }) {
  const { method, value, devCode, sentAt } = pending;
  const { sendCode } = useSignUp();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<Problem>();
  const [shakeCount, setShakeCount] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const secondsLeft = useResendCountdown(sentAt);

  const input = useRef<TextInputInstance>(null);
  // Blocks a second submit that arrives before the next render.
  const isSubmitting = useRef(false);
  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  // Android doesn't open the keyboard for `autoFocus` while the screen is still
  // sliding in, so focus again once it has arrived.
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        input.current?.blur();
        input.current?.focus();
      }, 400);
      return () => clearTimeout(timer);
    }, []),
  );

  // Only a new code helps once this one is used up.
  const isBlocked =
    problem?.status === "expired" || problem?.status === "locked";

  async function submit(digits: string) {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setIsChecking(true);
    try {
      const result = await verifyCode(method, value, digits);
      if (!isOpen.current) return;

      if (result.status !== "ok") {
        setProblem(result);
        setCode("");
        setShakeCount((count) => count + 1);
      } else if (result.existingUser) {
        await signIn(result.existingUser.id);
        replaceFlow("/PhotoPage");
      } else {
        router.replace("/create-profile");
      }
    } catch (error) {
      setCode("");
      reportSaveError("Couldn't check the code")(error);
    } finally {
      isSubmitting.current = false;
      setIsChecking(false);
    }
  }

  function changeCode(digits: string) {
    if (isSubmitting.current) return;
    setCode(digits);
    if (digits) setProblem(undefined);
    if (digits.length === CODE_LENGTH) submit(digits);
  }

  async function resend() {
    setIsResending(true);
    try {
      await sendCode(method, value);
      setCode("");
      setProblem(undefined);
      input.current?.focus();
    } catch (error) {
      reportSaveError("Couldn't send the code")(error);
    } finally {
      setIsResending(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <AuthScreen step={2}>
      {__DEV__ && devCode ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText} selectable>
            Dev code: {devCode}
          </Text>
        </View>
      ) : null}

      <Card style={shadows.soft}>
        <Text style={styles.title} accessibilityRole="header">
          Enter the code
        </Text>
        <View style={styles.sentRow}>
          <Text style={styles.sentTo}>
            We sent it to {maskContact(method, value)}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.dismissTo("/sign-up")}
            style={styles.change}
          >
            <Text style={styles.changeLabel}>Change</Text>
          </Pressable>
        </View>

        <CodeInput
          ref={input}
          value={code}
          onChange={changeCode}
          hasError={Boolean(problem)}
          editable={!isBlocked}
          shakeCount={shakeCount}
        />

        <View style={styles.status} accessibilityLiveRegion="polite">
          {isChecking ? (
            <ActivityIndicator color={colors.accent} />
          ) : problem ? (
            <Text style={styles.error}>{describe(problem)}</Text>
          ) : null}
        </View>

        <AppButton
          label={
            secondsLeft > 0
              ? `Resend in ${minutes}:${seconds}`
              : "Resend code"
          }
          variant="secondary"
          disabled={secondsLeft > 0}
          loading={isResending}
          onPress={resend}
          style={styles.button}
        />
      </Card>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  banner: {
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.devBanner,
  },
  bannerText: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  sentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: spacing.md,
  },
  sentTo: {
    flexShrink: 1,
    fontSize: 15,
    color: colors.textMuted,
  },
  change: {
    minHeight: 44,
    minWidth: 56,
    justifyContent: "center",
  },
  changeLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.accent,
    textDecorationLine: "underline",
  },
  status: {
    minHeight: 22,
    alignItems: "center",
  },
  error: {
    fontSize: 14,
    textAlign: "center",
    color: colors.error,
  },
  button: {
    minHeight: 52,
  },
});
