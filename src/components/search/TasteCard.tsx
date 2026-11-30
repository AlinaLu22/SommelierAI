import { StyleSheet, Text, View } from "react-native";

import { ChoiceChip } from "@/components/search/ChoiceChip";
import { DescriptionInput } from "@/components/search/DescriptionInput";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import {
  COLOR_OPTIONS,
  MAX_DESCRIPTION_LENGTH,
  SWEETNESS_LABELS,
  SWEETNESS_OPTIONS,
} from "@/constants/taste";
import { colors, shadows, spacing } from "@/constants/theme";
import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import type { TasteDraft, TasteProfile } from "@/types/search";
import { formatDayMonth } from "@/utils/formatDate";

type Props = {
  draft: TasteDraft;
  saved: TasteProfile | null;
  hasChanges: boolean;
  onChange: (draft: TasteDraft) => void;
  onSave: () => void;
  onScan: () => void;
  onInputFocus: () => void;
};

/** Adds or removes `value`, keeping the order of `options`. */
function toggle<T>(options: T[], selected: T[], value: T): T[] {
  return options.filter((option) =>
    option === value ? !selected.includes(value) : selected.includes(option),
  );
}

export function TasteCard({
  draft,
  saved,
  hasChanges,
  onChange,
  onSave,
  onScan,
  onInputFocus,
}: Props) {
  return (
    <Card style={shadows.soft}>
      <View style={styles.row}>
        <Text style={styles.title} accessibilityRole="header">
          My taste
        </Text>
        {saved && !hasChanges ? (
          <Text style={styles.saved}>Saved ✓</Text>
        ) : null}
      </View>

      <View style={styles.chips}>
        {COLOR_OPTIONS.map((color) => (
          <ChoiceChip
            key={color}
            label={WINE_TYPE_LABELS[color]}
            selected={draft.colors.includes(color)}
            onPress={() =>
              onChange({
                ...draft,
                colors: toggle(COLOR_OPTIONS, draft.colors, color),
              })
            }
          />
        ))}
      </View>
      <View style={styles.chips}>
        {SWEETNESS_OPTIONS.map((level) => (
          <ChoiceChip
            key={level}
            label={SWEETNESS_LABELS[level]}
            selected={draft.sweetness.includes(level)}
            onPress={() =>
              onChange({
                ...draft,
                sweetness: toggle(SWEETNESS_OPTIONS, draft.sweetness, level),
              })
            }
          />
        ))}
        <ChoiceChip
          label="Kosher"
          selected={draft.kosherOnly}
          onPress={() =>
            onChange({ ...draft, kosherOnly: !draft.kosherOnly })
          }
        />
      </View>

      <DescriptionInput
        accessibilityLabel="My taste description"
        placeholder="e.g. Dry red, medium body, cherry and spice notes"
        value={draft.text}
        onFocus={onInputFocus}
        onChangeText={(text) => onChange({ ...draft, text })}
      />
      <View style={styles.row}>
        <Text style={styles.meta}>
          {draft.text.length}/{MAX_DESCRIPTION_LENGTH}
        </Text>
        {saved ? (
          <Text style={styles.meta}>
            Updated {formatDayMonth(saved.updatedAt)}
          </Text>
        ) : null}
      </View>

      <AppButton
        label="Save my taste"
        disabled={!hasChanges}
        onPress={onSave}
        style={styles.button}
      />
      <AppButton
        label="Scan shelf with my taste"
        variant="secondary"
        icon="camera-outline"
        disabled={!saved}
        onPress={onScan}
        style={styles.button}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  saved: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.kosher,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  meta: {
    fontSize: 13,
    color: colors.textMuted,
  },
  button: {
    minHeight: 52,
  },
});
