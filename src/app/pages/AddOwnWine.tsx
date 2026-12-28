import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { FormInput } from "@/components/auth/FormInput";
import { ChoiceChip } from "@/components/search/ChoiceChip";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { screenHeaderOptions } from "@/constants/header";
import { colors, shadows, spacing } from "@/constants/theme";
import { SWEETNESS_LABELS } from "@/constants/wineStyles";
import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import { nameBottleOnPhoto } from "@/services/identifiedBottles";
import { nameBottle } from "@/services/recognitionApi";
import { saveScannedWines } from "@/services/scannedWines";
import type { WineSweetness, WineType } from "@/types/wine";

// Sparkling wines are not part of the project yet.
const TYPES: WineType[] = ["red", "white", "rose"];
const SWEETNESS: WineSweetness[] = ["dry", "semi-dry", "semi-sweet", "sweet"];

/**
 * Names a bottle that was not recognized. It goes to the user's own wine
 * database, which is searched before the ready-made ones.
 */
export default function AddOwnWine() {
  const { photoUri = "", bottleIndex = "", unrecognizedId = "", labelText = "" } =
    useLocalSearchParams<{
      photoUri?: string;
      bottleIndex?: string;
      unrecognizedId?: string;
      labelText?: string;
    }>();
  const [name, setName] = useState("");
  const [producer, setProducer] = useState("");
  const [vintage, setVintage] = useState("");
  const [type, setType] = useState<WineType>();
  const [sweetness, setSweetness] = useState<WineSweetness>();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();

  const year = vintage.trim() === "" ? undefined : Number(vintage);
  const yearIsValid =
    year === undefined ||
    (Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear() + 1);
  const canSave =
    (name.trim() !== "" || producer.trim() !== "") && yearIsValid && !isSaving;

  async function save() {
    if (!canSave) return;
    setIsSaving(true);
    setError(undefined);
    try {
      const wine = await nameBottle(Number(unrecognizedId), {
        name: name.trim(),
        producer: producer.trim(),
        vintage: year,
        type,
        sweetness,
      });
      await saveScannedWines([wine]).catch((cause: unknown) =>
        console.warn("Couldn't keep the wine on the phone", cause),
      );
      nameBottleOnPhoto(photoUri, Number(bottleIndex), wine);
      router.back();
    } catch (cause) {
      console.warn("Couldn't name the bottle", cause);
      setError(cause instanceof Error ? cause.message : "Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <>
      <Stack.Screen options={screenHeaderOptions("Add this wine")} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={shadows.soft}>
          <Text style={styles.hint}>
            Bottle {bottleIndex} wasn&apos;t found in the wine databases. Tell us
            what it is and it will be recognized next time.
          </Text>
          {labelText ? (
            <Text style={styles.read}>We read: {labelText}</Text>
          ) : null}

          <Text style={styles.label}>Winery</Text>
          <FormInput
            accessibilityLabel="Winery"
            value={producer}
            onChangeText={setProducer}
            placeholder="e.g. Yarden"
            autoCapitalize="words"
            maxLength={80}
          />
          <Text style={styles.label}>Wine name</Text>
          <FormInput
            accessibilityLabel="Wine name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Cabernet Sauvignon"
            autoCapitalize="words"
            maxLength={80}
          />
          <Text style={styles.label}>Year (optional)</Text>
          <FormInput
            accessibilityLabel="Year"
            value={vintage}
            onChangeText={setVintage}
            placeholder="e.g. 2021"
            keyboardType="number-pad"
            maxLength={4}
            hasError={!yearIsValid}
          />

          <Text style={styles.label}>Colour (optional)</Text>
          <View style={styles.chips}>
            {TYPES.map((option) => (
              <ChoiceChip
                key={option}
                label={WINE_TYPE_LABELS[option]}
                selected={type === option}
                onPress={() => setType(type === option ? undefined : option)}
              />
            ))}
          </View>
          <Text style={styles.label}>Sweetness (optional)</Text>
          <View style={styles.chips}>
            {SWEETNESS.map((option) => (
              <ChoiceChip
                key={option}
                label={SWEETNESS_LABELS[option]}
                selected={sweetness === option}
                onPress={() =>
                  setSweetness(sweetness === option ? undefined : option)
                }
              />
            ))}
          </View>
        </Card>

        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <AppButton
          label="Save wine"
          disabled={!canSave}
          loading={isSaving}
          onPress={save}
          style={styles.button}
        />
      </ScrollView>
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
  hint: {
    fontSize: 15,
    color: colors.text,
  },
  read: {
    marginTop: spacing.xs,
    fontSize: 13,
    color: colors.textMuted,
  },
  label: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  error: {
    fontSize: 15,
    textAlign: "center",
    color: colors.error,
  },
  button: {
    minHeight: 52,
  },
});
