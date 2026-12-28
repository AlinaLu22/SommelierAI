export type DishCategory =
  | "meat"
  | "fish"
  | "cheese"
  | "vegetarian"
  | "dessert"
  | "other";

export type Kashrut = "meat" | "dairy" | "parve";

/** The wine styles the recipe database is sorted by (sparkling is not part of it). */
export type WineGroup =
  | "rose-dry"
  | "rose-semi-dry"
  | "rose-semi-sweet"
  | "rose-sweet"
  | "white-dry"
  | "white-semi-dry"
  | "white-semi-sweet"
  | "white-sweet"
  | "red-dry"
  | "red-semi-dry"
  | "red-semi-sweet"
  | "red-sweet";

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
