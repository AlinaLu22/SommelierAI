/**
 * The bundled recipe database (see `backend/scripts/build_recipes.py`): dishes
 * and cocktails sorted into twelve groups of wine style. Nothing here touches
 * the network or storage, so every function is easy to test.
 */
import database from "@/data/recipeDatabase.json";
import type { CocktailRecipe } from "@/types/cocktail";
import type { DishRecipe, FoodPairing, WineGroup } from "@/types/recipe";

type DatabaseDish = DishRecipe & {
  note: string;
  fits: Record<string, string>;
};

type DatabaseCocktail = CocktailRecipe & {
  pairingNote: string;
  fits: string[];
};

type Database = {
  groups: Record<WineGroup, { dishes: string[]; cocktails: string[] }>;
  /** Why a cocktail suits each group: the same drink reads differently for each wine. */
  cocktailNotes: Record<WineGroup, string>;
  reasons: Record<string, { note: string; pairingNote: string }>;
  dishes: Record<string, DatabaseDish>;
  cocktails: Record<string, DatabaseCocktail>;
};

const data = database as unknown as Database;

/** Returns a number from 0 up to, but not including, 1. */
export type RandomSource = () => number;

/** A random item that is not in `avoid`, unless nothing else is left. */
export function pickRandom(
  ids: readonly string[],
  avoid: readonly string[] = [],
  random: RandomSource = Math.random,
): string | undefined {
  const fresh = ids.filter((id) => !avoid.includes(id));
  const pool = fresh.length > 0 ? fresh : ids;
  return pool[Math.floor(random() * pool.length)];
}

/** How many recipes of each kind a group has. */
export function countRecipes(group: WineGroup) {
  const { dishes, cocktails } = data.groups[group];
  return { dishes: dishes.length, cocktails: cocktails.length };
}

/** A dish for this wine group, or `undefined` if the group has none. */
export function pickDishForGroup(
  group: WineGroup,
  avoid: readonly string[] = [],
  random: RandomSource = Math.random,
): FoodPairing | undefined {
  const id = pickRandom(data.groups[group].dishes, avoid, random);
  const dish = id ? data.dishes[id] : undefined;
  if (!dish) return undefined;

  const reason = data.reasons[dish.fits[group]];
  return {
    id: dish.id,
    dish: dish.title,
    category: dish.category,
    note: reason?.note ?? dish.note,
    minutes: dish.minutes,
    kashrut: dish.kashrut,
    recipeId: dish.id,
  };
}

function toCocktail(
  cocktail: DatabaseCocktail,
  group: WineGroup,
): CocktailRecipe {
  const { pairingNote: ownNote, fits: _fits, ...recipe } = cocktail;
  const pairingNote = data.cocktailNotes[group] ?? ownNote;
  const madeWithWine = recipe.ingredients.some((item) => item.isWine);
  return {
    ...recipe,
    description: madeWithWine
      ? `Made with wine. ${pairingNote}`
      : pairingNote,
  };
}

/** A cocktail for this wine group, or `undefined` if the group has none. */
export function pickCocktailForGroup(
  group: WineGroup,
  avoid: readonly string[] = [],
  random: RandomSource = Math.random,
): CocktailRecipe | undefined {
  const id = pickRandom(data.groups[group].cocktails, avoid, random);
  const cocktail = id ? data.cocktails[id] : undefined;
  return cocktail ? toCocktail(cocktail, group) : undefined;
}

/** Why this dish suits this group of wine, in a sentence or two. */
export function pairingNoteFor(
  recipeId: string,
  group: WineGroup,
): string | undefined {
  const reason = data.dishes[recipeId]?.fits[group];
  return reason ? data.reasons[reason]?.pairingNote : undefined;
}

/** The full recipe of a dish from the database, if it is one of ours. */
export function findDatabaseDish(id: string): DishRecipe | undefined {
  const dish = data.dishes[id];
  if (!dish) return undefined;
  // The list line and the groups belong to the pairing, not to the recipe.
  const { note: _note, fits: _fits, ...recipe } = dish;
  return recipe;
}
