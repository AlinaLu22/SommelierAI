import { Image, Linking, StyleSheet, Text, View } from "react-native";

import {
  Chip,
  Chips,
  Highlight,
  IngredientRow,
  RecipeHeading,
  Steps,
} from "@/components/extras/RecipeParts";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import {
  CATEGORY_ICONS,
  DIFFICULTY_LABELS,
  KASHRUT_LABELS,
} from "@/constants/dishes";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { DishRecipe } from "@/types/recipe";
import { reportSaveError } from "@/utils/dialogs";
import { formatMinutes } from "@/utils/formatMinutes";

export function DishRecipeView({ recipe }: { recipe: DishRecipe }) {
  const { url } = recipe.source;
  const icon = CATEGORY_ICONS[recipe.category] ?? CATEGORY_ICONS.other;

  return (
    <>
      {recipe.imageUrl ? (
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.photo}
          accessibilityLabel={`Photo of ${recipe.title}`}
        />
      ) : (
        <View style={[styles.photo, styles.placeholder]}>
          <Icon {...icon} size={64} color={colors.accent} />
        </View>
      )}

      <Card style={shadows.soft}>
        <Text style={styles.title} accessibilityRole="header">
          {recipe.title}
        </Text>
        <Chips>
          <Chip label={formatMinutes(recipe.minutes)} />
          <Chip label={DIFFICULTY_LABELS[recipe.difficulty]} />
          <Chip
            label={`×${recipe.servings}`}
            accessibilityLabel={`Serves ${recipe.servings}`}
          />
          <Chip label={KASHRUT_LABELS[recipe.kashrut]} />
        </Chips>

        <RecipeHeading>Why it works with this wine</RecipeHeading>
        <Highlight>{recipe.pairingNote}</Highlight>

        <RecipeHeading>Ingredients</RecipeHeading>
        {recipe.ingredients.map((ingredient) => (
          <IngredientRow
            key={ingredient.name}
            amount={ingredient.amount}
            name={ingredient.name}
          />
        ))}

        <RecipeHeading>Steps</RecipeHeading>
        <Steps steps={recipe.steps} />

        <Text style={styles.source}>Source: {recipe.source.name}</Text>
        {url ? (
          <AppButton
            label="Open original recipe"
            variant="secondary"
            icon="open-outline"
            onPress={() => {
              Linking.openURL(url).catch(
                reportSaveError("Couldn't open the recipe"),
              );
            }}
          />
        ) : null}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: "100%",
    height: 180,
    borderRadius: radius.md,
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accentSoft,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  source: {
    marginTop: spacing.sm,
    fontSize: 13,
    color: colors.textMuted,
  },
});
