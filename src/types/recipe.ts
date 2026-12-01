export type DishCategory =
  | "meat"
  | "fish"
  | "cheese"
  | "vegetarian"
  | "dessert"
  | "other";

export type Kashrut = "meat" | "dairy" | "parve";

/** A dish suggested for a wine. */
export type FoodPairing = {
  id: string;
  /** "Rosemary lamb chops" */
  dish: string;
  category: DishCategory;
  /** Why it goes with this wine, one short line. */
  note: string;
  minutes?: number;
  kashrut?: Kashrut;
  /** Without it there is no recipe yet. */
  recipeId?: string;
};

export type DishRecipe = {
  id: string;
  title: string;
  category: DishCategory;
  /** Why it works with this type of wine, in 1–2 sentences. */
  pairingNote: string;
  kashrut: Kashrut;
  minutes: number;
  difficulty: "easy" | "medium" | "hard";
  servings: number;
  ingredients: { name: string; amount: string }[];
  steps: string[];
  imageUrl?: string;
  /** Later: the website it came from. */
  source: { name: string; url?: string; fetchedAt?: string };
};
