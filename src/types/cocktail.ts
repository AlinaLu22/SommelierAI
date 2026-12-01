import type { WineType } from "@/types/wine";

export type CocktailIngredient = {
  name: string;
  /** "100 ml", "1 slice", "to fill" */
  amount: string;
  /** `true` for the wine itself. */
  isWine?: boolean;
};

export type CocktailRecipe = {
  id: string;
  name: string;
  wineType: WineType;
  /** One short line. */
  description: string;
  glass: string;
  /** Hands-on time. */
  minutes: number;
  /** e.g. "+ 2 h in the fridge" */
  waitNote?: string;
  difficulty: "easy" | "medium";
  /** "1", "4–6" */
  servings: string;
  ingredients: CocktailIngredient[];
  steps: string[];
  tip?: string;
};
