import { router } from "expo-router";
import {
  createContext,
  useRef,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/ui/IconButton";
import { colors, radius, spacing } from "@/constants/theme";

const STEPS = 3;
/** Space kept above the focused field, for its label. */
const FIELD_MARGIN = 96;

/** Text fields call this on focus, to be kept in view above the keyboard. */
export const RevealInputContext = createContext<() => void>(() => {});

type Props = {
  step: 1 | 2 | 3;
  children: ReactNode;
};

/** The frame shared by the sign-up steps: progress, back arrow and keyboard. */
export function AuthScreen({ step, children }: Props) {
  const insets = useSafeAreaInsets();
  const scrollView = useRef<ScrollViewInstance>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  const paddingTop = insets.top + spacing.md;

  /** Scrolls the focused field clear of the keyboard. */
  function revealInput() {
    // Checked first: web has no on-screen keyboard to report, and no
    // `currentlyFocusedInput`.
    if (!Keyboard.isVisible() || !content.current) return;
    const input = TextInput.State.currentlyFocusedInput();
    if (!input) return;
    input.measureLayout(content.current, (_x, y) => {
      scrollView.current?.scrollTo({
        y: Math.max(paddingTop + y - FIELD_MARGIN, 0),
      });
    });
  }

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/sign-up");
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView
        ref={scrollView}
        // Runs when the keyboard opens and shrinks the visible area.
        onLayout={revealInput}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <View ref={content} style={styles.content}>
          <View style={styles.progressRow}>
            {step > 1 ? (
              <IconButton
                icon="arrow-back"
                accessibilityLabel="Back"
                onPress={goBack}
              />
            ) : null}
            <Text style={styles.stepLabel}>
              Step {step} of {STEPS}
            </Text>
            <View
              style={styles.track}
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel="Sign-up progress"
              accessibilityValue={{ min: 0, max: STEPS, now: step }}
            >
              <View
                style={[styles.fill, { width: `${(step / STEPS) * 100}%` }]}
              />
            </View>
          </View>
          <RevealInputContext value={revealInput}>
            {children}
          </RevealInputContext>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
  },
  content: {
    gap: spacing.lg,
  },
  progressRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  track: {
    flex: 1,
    height: 6,
    overflow: "hidden",
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  fill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
});
