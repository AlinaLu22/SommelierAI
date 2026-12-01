import type { IconSpec } from "@/components/ui/Icon";
import type { DishCategory, DishRecipe, Kashrut } from "@/types/recipe";

export const CATEGORY_ICONS: Record<DishCategory, IconSpec> = {
  meat: { name: "flame-outline" },
  fish: { name: "fish-outline" },
  cheese: { family: "material-community", name: "cheese" },
  vegetarian: { name: "leaf-outline" },
  dessert: { name: "ice-cream-outline" },
  other: { name: "restaurant-outline" },
};

export const KASHRUT_LABELS: Record<Kashrut, string> = {
  meat: "Meat",
  dairy: "Dairy",
  parve: "Parve",
};

export const DIFFICULTY_LABELS: Record<DishRecipe["difficulty"], string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
