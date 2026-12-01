import { router, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from "react-native";

import { NewSearchCard } from "@/components/search/NewSearchCard";
import { TasteCard } from "@/components/search/TasteCard";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { Snackbar } from "@/components/ui/Snackbar";
import { EMPTY_TASTE } from "@/constants/taste";
import { colors, spacing } from "@/constants/theme";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { useTasteProfile } from "@/hooks/useTasteProfile";
import type { TasteDraft } from "@/types/search";
import { confirmAction } from "@/utils/dialogs";
import { openScan } from "@/utils/scanSearch";

function isSameTaste(a: TasteDraft, b: TasteDraft) {
  return (
    a.text.trim() === b.text.trim() &&
    a.kosherOnly === b.kosherOnly &&
    a.colors.join() === b.colors.join() &&
    a.sweetness.join() === b.sweetness.join()
  );
}

export default function Searching() {
  const headerHeight = useHeaderHeight();
  // Set right after an account is created.
  const { welcome } = useLocalSearchParams<{ welcome?: string }>();
  const { profile, failed, save } = useTasteProfile();
  const { recent, add } = useRecentSearches();
  // Unsaved edits. `null` means the card shows the saved taste.
  const [edits, setEdits] = useState<TasteDraft | null>(null);
  const scrollView = useRef<ScrollViewInstance>(null);
  // Top of each card in the scroll content, and the card being typed in.
  const cardTops = useRef({ taste: 0, search: 0 });
  const focusedCard = useRef<"taste" | "search">(null);

  /** Scrolls the card being typed in to the top, clear of the keyboard. */
  function revealFocusedCard() {
    if (!focusedCard.current || !Keyboard.isVisible()) return;
    const top = cardTops.current[focusedCard.current];
    scrollView.current?.scrollTo({ y: top - spacing.lg });
  }

  function focusCard(card: "taste" | "search") {
    focusedCard.current = card;
    revealFocusedCard();
  }

  const saved: TasteDraft = profile
    ? {
        text: profile.text,
        colors: profile.colors,
        sweetness: profile.sweetness,
        kosherOnly: profile.kosherOnly,
      }
    : EMPTY_TASTE;
  const draft = edits ?? saved;

  async function saveTaste() {
    Keyboard.dismiss();
    const submitted = draft;
    if (await save(submitted)) {
      // Keep anything typed while saving.
      setEdits((current) => (current === submitted ? null : current));
    }
  }

  function saveAsTaste(text: string) {
    confirmAction({
      title: "Save as my taste?",
      message: "This replaces your saved description.",
      confirmLabel: "Save",
      onConfirm: async () => {
        // Chips come from the saved taste; other unsaved edits stay unsaved.
        if (await save({ ...saved, text })) {
          setEdits((current) => (current ? { ...current, text } : null));
        }
      },
    });
  }

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
      >
        <ScrollView
          ref={scrollView}
          // Runs when the keyboard opens and shrinks the visible area.
          onLayout={revealFocusedCard}
          contentContainerStyle={styles.content}
          // Taps outside a field dismiss the keyboard; buttons still work.
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View
            onLayout={(event) => {
              cardTops.current.taste = event.nativeEvent.layout.y;
            }}
          >
            {profile === undefined ? (
              <LoadingCard
                failed={failed}
                failedMessage="Couldn’t load your taste."
              />
            ) : (
              <TasteCard
                draft={draft}
                saved={profile}
                hasChanges={!isSameTaste(draft, saved)}
                onChange={setEdits}
                onSave={saveTaste}
                onInputFocus={() => focusCard("taste")}
                onScan={() => {
                  if (!profile) return;
                  Keyboard.dismiss();
                  openScan({
                    source: "profile",
                    text: profile.text,
                    useProfile: true,
                  });
                }}
              />
            )}
          </View>
          <View
            onLayout={(event) => {
              cardTops.current.search = event.nativeEvent.layout.y;
            }}
          >
            <NewSearchCard
              recent={recent}
              onSearch={(text, useTaste) => {
                Keyboard.dismiss();
                add(text);
                openScan({ source: "oneOff", text, useProfile: useTaste });
              }}
              onSaveAsTaste={saveAsTaste}
              onInputFocus={() => focusCard("search")}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {welcome ? (
        <Snackbar
          message={`Welcome, ${welcome}! Tell us what you like.`}
          onDismiss={() => router.setParams({ welcome: undefined })}
        />
      ) : null}
    </View>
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
