import { StyleSheet, Text } from "react-native";

import {
  Chip,
  Chips,
  Highlight,
  IngredientRow,
  RecipeHeading,
  Steps,
} from "@/components/extras/RecipeParts";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { DIFFICULTY_LABELS } from "@/constants/dishes";
import { colors, shadows } from "@/constants/theme";
import type { CocktailRecipe } from "@/types/cocktail";

export function CocktailCard({ cocktail }: { cocktail: CocktailRecipe }) {
  const time = [`${cocktail.minutes} min`, cocktail.waitNote]
    .filter(Boolean)
    .join(" ");

  return (
    <Card style={shadows.soft}>
      <Chips>
        <Chip label={time} />
        <Chip label={DIFFICULTY_LABELS[cocktail.difficulty]} />
        <Chip label={cocktail.glass} />
        <Chip
          label={`×${cocktail.servings}`}
          accessibilityLabel={`Serves ${cocktail.servings}`}
        />
      </Chips>

      <RecipeHeading>Ingredients</RecipeHeading>
      {cocktail.ingredients.map((ingredient) => (
        <IngredientRow
          key={ingredient.name}
          amount={ingredient.amount}
          name={ingredient.name}
          badge={ingredient.isWine ? "your bottle" : undefined}
        />
      ))}

      <RecipeHeading>Steps</RecipeHeading>
      <Steps steps={cocktail.steps} />

      {cocktail.tip ? (
        <Highlight
          icon={<Icon name="bulb-outline" size={20} color={colors.accent} />}
        >
          {cocktail.tip}
        </Highlight>
      ) : null}

      <Text style={styles.footer}>18+ · Drink responsibly.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  footer: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
