import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";

import { DishRecipeView } from "@/components/extras/DishRecipeView";
import { ExtraScreen } from "@/components/extras/ExtraScreen";
import { StateCard } from "@/components/extras/StateCard";
import { Card, EmptyText } from "@/components/ui/Card";
import { colors, shadows } from "@/constants/theme";
import { useRecipe } from "@/hooks/useRecipe";

export default function DishRecipe() {
  const { recipeId = "" } = useLocalSearchParams<{
    wineId?: string;
    recipeId?: string;
  }>();
  const { data, isLoading, error, retry } = useRecipe(recipeId);

  return (
    <ExtraScreen title={data?.title ?? "Recipe"}>
      {data ? (
        <DishRecipeView recipe={data} />
      ) : error ? (
        <StateCard message="Couldn't load the recipe." onRetry={retry} />
      ) : data === null ? (
        <StateCard message="No recipe for this dish yet." />
      ) : isLoading ? (
        <Card style={shadows.soft}>
          <ActivityIndicator size="large" color={colors.accent} />
          <EmptyText>Finding a recipe…</EmptyText>
        </Card>
      ) : null}
    </ExtraScreen>
  );
}
