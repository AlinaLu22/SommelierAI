import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { DescriptionInput } from "@/components/search/DescriptionInput";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { MAX_DESCRIPTION_LENGTH } from "@/constants/taste";
import { colors, radius, shadows, spacing } from "@/constants/theme";

type Props = {
  recent: string[];
  onSearch: (text: string, useTaste: boolean) => void;
  onSaveAsTaste: (text: string) => void;
  onInputFocus: () => void;
};

export function NewSearchCard({
  recent,
  onSearch,
  onSaveAsTaste,
  onInputFocus,
}: Props) {
  const [text, setText] = useState("");
  const [useTaste, setUseTaste] = useState(true);
  const trimmed = text.trim();

  return (
    <Card title="New search" style={shadows.soft}>
      <DescriptionInput
        accessibilityLabel="New search description"
        placeholder="e.g. Something light for fish tonight"
        value={text}
        onChangeText={setText}
        onFocus={onInputFocus}
      />
      <Text style={styles.counter}>
        {text.length}/{MAX_DESCRIPTION_LENGTH}
      </Text>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: useTaste }}
        aria-checked={useTaste}
        onPress={() => setUseTaste((value) => !value)}
        style={styles.checkbox}
      >
        <Icon
          name={useTaste ? "checkbox" : "square-outline"}
          size={24}
          color={colors.accent}
        />
        <Text style={styles.checkboxLabel}>Also use my taste</Text>
      </Pressable>

      <AppButton
        label="Search with this description"
        disabled={!trimmed}
        onPress={() => onSearch(trimmed, useTaste)}
        style={styles.button}
      />

      {recent.length > 0 ? (
        <View style={styles.recent}>
          <Text style={styles.recentTitle}>Recent</Text>
          {recent.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityHint="Fills the description field"
              onPress={() => setText(item)}
              style={styles.recentChip}
            >
              <Text style={styles.recentLabel} numberOfLines={1}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {trimmed ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onSaveAsTaste(trimmed)}
          style={styles.link}
        >
          <Text style={styles.linkLabel}>Save as my taste</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  counter: {
    fontSize: 13,
    color: colors.textMuted,
  },
  checkbox: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  checkboxLabel: {
    fontSize: 15,
    color: colors.text,
  },
  button: {
    minHeight: 52,
  },
  recent: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  recentChip: {
    maxWidth: "100%",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  recentLabel: {
    fontSize: 14,
    color: colors.accent,
  },
  link: {
    alignSelf: "center",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.accent,
    textDecorationLine: "underline",
  },
});
