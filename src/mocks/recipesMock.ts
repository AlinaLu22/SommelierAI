import type { RecipeProvider } from "@/services/recipes";
import type { DishRecipe, FoodPairing } from "@/types/recipe";
import type { WineType } from "@/types/wine";
import { toWineType } from "@/utils/wineType";

/** Development only: set to `true` to see the recipe error state. */
export const SIMULATE_RECIPE_ERROR: boolean = false;

const DELAY_MS = 500;

const source = { name: "SommelierAI test kitchen" };

/** A recipe and the line shown for it in the list of dishes. */
type MockDish = DishRecipe & { note: string };

// Kosher rules: no pork or shellfish, and never meat and dairy together.
const DISHES: Record<WineType, MockDish[]> = {
  red: [
    {
      id: "rosemary-lamb-chops",
      title: "Rosemary lamb chops",
      category: "meat",
      note: "Tannins love fat.",
      pairingNote:
        "The tannins in a red wine soften next to fatty lamb, and rosemary echoes its herbal notes.",
      kashrut: "meat",
      minutes: 35,
      difficulty: "medium",
      servings: 4,
      ingredients: [
        { amount: "8", name: "Lamb chops" },
        { amount: "30 ml", name: "Olive oil" },
        { amount: "3", name: "Garlic cloves, crushed" },
        { amount: "8 g", name: "Fresh rosemary, chopped" },
        { amount: "6 g", name: "Salt" },
        { amount: "2 g", name: "Black pepper" },
      ],
      steps: [
        "Mix the oil, garlic, rosemary, salt and pepper.",
        "Rub the mixture over the chops and leave them for 15 minutes.",
        "Heat a heavy pan until very hot.",
        "Sear the chops for 3–4 minutes on each side.",
        "Rest them for 5 minutes before serving.",
      ],
      source,
    },
    {
      id: "beef-red-wine-stew",
      title: "Beef stew with red wine",
      category: "meat",
      note: "A rich stew matches a full body.",
      pairingNote:
        "Slow-cooked beef has the weight to stand up to a full-bodied red, and the wine in the pot links the two.",
      kashrut: "meat",
      minutes: 150,
      difficulty: "medium",
      servings: 4,
      ingredients: [
        { amount: "800 g", name: "Beef chuck, cubed" },
        { amount: "45 ml", name: "Olive oil" },
        { amount: "2", name: "Onions, chopped" },
        { amount: "3", name: "Carrots, sliced" },
        { amount: "3", name: "Garlic cloves, sliced" },
        { amount: "30 g", name: "Tomato paste" },
        { amount: "250 ml", name: "Dry red wine" },
        { amount: "400 ml", name: "Beef stock" },
        { amount: "2", name: "Bay leaves" },
      ],
      steps: [
        "Brown the beef in the oil in a large pot, in batches, then set it aside.",
        "Cook the onions and carrots in the same pot until soft.",
        "Stir in the garlic and tomato paste for 1 minute.",
        "Pour in the wine and scrape up the brown bits.",
        "Return the beef with the stock and bay leaves.",
        "Cover and simmer gently for 2 hours, until tender.",
      ],
      source,
    },
    {
      id: "mushroom-risotto",
      title: "Mushroom risotto",
      category: "vegetarian",
      note: "Earthy mushrooms suit earthy notes.",
      pairingNote:
        "Mushrooms and parmesan bring savoury depth that flatters the earthy, oaky side of a red wine.",
      kashrut: "dairy",
      minutes: 40,
      difficulty: "medium",
      servings: 4,
      ingredients: [
        { amount: "320 g", name: "Arborio rice" },
        { amount: "400 g", name: "Mushrooms, sliced" },
        { amount: "1", name: "Onion, finely chopped" },
        { amount: "50 g", name: "Butter" },
        { amount: "30 ml", name: "Olive oil" },
        { amount: "1.2 l", name: "Hot vegetable stock" },
        { amount: "60 g", name: "Parmesan, grated" },
        { amount: "5 g", name: "Salt" },
      ],
      steps: [
        "Fry the mushrooms in the oil until golden, then set them aside.",
        "Cook the onion in half the butter until soft.",
        "Add the rice and stir for 1 minute.",
        "Add the stock a ladle at a time, stirring, for about 18 minutes.",
        "Fold in the mushrooms, parmesan, salt and remaining butter.",
        "Cover for 2 minutes, then serve.",
      ],
      source,
    },
  ],
  white: [
    {
      id: "lemon-herb-salmon",
      title: "Lemon-herb baked salmon",
      category: "fish",
      note: "Citrus lifts rich fish.",
      pairingNote:
        "A white wine's acidity cuts through the richness of salmon, and lemon and herbs mirror its fresh notes.",
      kashrut: "parve",
      minutes: 25,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "4", name: "Salmon fillets (150 g each)" },
        { amount: "30 ml", name: "Olive oil" },
        { amount: "1", name: "Lemon, sliced" },
        { amount: "2", name: "Garlic cloves, minced" },
        { amount: "10 g", name: "Fresh dill and parsley, chopped" },
        { amount: "5 g", name: "Salt" },
      ],
      steps: [
        "Heat the oven to 200°C.",
        "Put the salmon on a lined tray.",
        "Mix the oil, garlic, herbs and salt, and spoon it over the fish.",
        "Lay the lemon slices on top.",
        "Bake for 12–15 minutes, until it flakes easily.",
      ],
      source,
    },
    {
      id: "lemon-thyme-chicken",
      title: "Roast chicken with lemon and thyme",
      category: "meat",
      note: "Bright wine, juicy roast.",
      pairingNote:
        "Roast chicken is rich enough for a rounder white, while lemon and thyme keep the pairing lively.",
      kashrut: "meat",
      minutes: 90,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "1.5 kg", name: "Whole chicken" },
        { amount: "45 ml", name: "Olive oil" },
        { amount: "2", name: "Lemons" },
        { amount: "6", name: "Garlic cloves" },
        { amount: "10 g", name: "Fresh thyme" },
        { amount: "600 g", name: "Potatoes, quartered" },
        { amount: "10 g", name: "Salt" },
      ],
      steps: [
        "Heat the oven to 200°C.",
        "Toss the potatoes with half the oil and salt in a roasting tin.",
        "Rub the chicken with the remaining oil, salt and thyme.",
        "Fill it with the lemon halves and garlic, and set it on the potatoes.",
        "Roast for about 75 minutes, until the juices run clear.",
        "Rest for 10 minutes before carving.",
      ],
      source,
    },
    {
      id: "zucchini-parmesan-pasta",
      title: "Pasta with zucchini and parmesan",
      category: "vegetarian",
      note: "Light sauce, crisp wine.",
      pairingNote:
        "Sweet zucchini and salty parmesan are delicate enough to let a crisp white shine.",
      kashrut: "dairy",
      minutes: 25,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "400 g", name: "Spaghetti" },
        { amount: "500 g", name: "Zucchini, thinly sliced" },
        { amount: "30 ml", name: "Olive oil" },
        { amount: "2", name: "Garlic cloves, sliced" },
        { amount: "60 g", name: "Parmesan, grated" },
        { amount: "1", name: "Lemon, zest only" },
      ],
      steps: [
        "Boil the spaghetti in salted water until al dente.",
        "Fry the zucchini in the oil until golden.",
        "Add the garlic and cook for 1 minute.",
        "Toss in the pasta with a splash of its cooking water.",
        "Stir in the parmesan and lemon zest and serve.",
      ],
      source,
    },
  ],
  rose: [
    {
      id: "watermelon-feta-salad",
      title: "Watermelon and feta salad",
      category: "vegetarian",
      note: "Sweet, salty and chilled.",
      pairingNote:
        "Juicy watermelon matches a rosé's red fruit, and salty feta makes it taste even fresher.",
      kashrut: "dairy",
      minutes: 15,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "800 g", name: "Watermelon, cubed" },
        { amount: "150 g", name: "Feta cheese, crumbled" },
        { amount: "1", name: "Small red onion, thinly sliced" },
        { amount: "10 g", name: "Fresh mint leaves" },
        { amount: "30 ml", name: "Olive oil" },
        { amount: "15 ml", name: "Lime juice" },
      ],
      steps: [
        "Arrange the watermelon on a wide plate.",
        "Scatter over the onion and feta.",
        "Whisk the oil with the lime juice and drizzle it on top.",
        "Finish with the mint and serve cold.",
      ],
      source,
    },
    {
      id: "chicken-shishlik",
      title: "Chicken shishlik skewers",
      category: "meat",
      note: "Made for the grill and a cold rosé.",
      pairingNote:
        "A chilled rosé refreshes the palate between bites of smoky, spiced chicken.",
      kashrut: "meat",
      minutes: 45,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "700 g", name: "Chicken thighs, cubed" },
        { amount: "45 ml", name: "Olive oil" },
        { amount: "30 ml", name: "Lemon juice" },
        { amount: "3", name: "Garlic cloves, crushed" },
        { amount: "6 g", name: "Sweet paprika" },
        { amount: "4 g", name: "Ground cumin" },
        { amount: "2", name: "Peppers, cut into squares" },
        { amount: "6 g", name: "Salt" },
      ],
      steps: [
        "Mix the oil, lemon juice, garlic, spices and salt.",
        "Coat the chicken and leave it for 20 minutes.",
        "Thread the chicken and peppers onto skewers.",
        "Grill over high heat for 12–15 minutes, turning often.",
        "Check that the chicken is cooked through and serve.",
      ],
      source,
    },
    {
      id: "shakshuka",
      title: "Shakshuka",
      category: "vegetarian",
      note: "Rosé handles tomato and spice.",
      pairingNote:
        "A fruity, dry rosé balances the tang of tomatoes and cools gentle chilli heat.",
      kashrut: "parve",
      minutes: 30,
      difficulty: "easy",
      servings: 3,
      ingredients: [
        { amount: "30 ml", name: "Olive oil" },
        { amount: "1", name: "Onion, chopped" },
        { amount: "1", name: "Red pepper, chopped" },
        { amount: "3", name: "Garlic cloves, sliced" },
        { amount: "800 g", name: "Canned chopped tomatoes" },
        { amount: "5 g", name: "Sweet paprika" },
        { amount: "3 g", name: "Ground cumin" },
        { amount: "6", name: "Eggs" },
      ],
      steps: [
        "Soften the onion and pepper in the oil.",
        "Add the garlic and spices and stir for 1 minute.",
        "Pour in the tomatoes and simmer for 10 minutes.",
        "Make six hollows and crack an egg into each.",
        "Cover and cook for 6–8 minutes, until the whites are set.",
      ],
      source,
    },
  ],
  sparkling: [
    {
      id: "potato-latkes",
      title: "Potato latkes",
      category: "vegetarian",
      note: "Bubbles cut through the crunch.",
      pairingNote:
        "Bubbles and acidity scrub the palate clean after each crisp, fried bite.",
      kashrut: "parve",
      minutes: 40,
      difficulty: "medium",
      servings: 4,
      ingredients: [
        { amount: "800 g", name: "Potatoes, peeled" },
        { amount: "1", name: "Onion" },
        { amount: "2", name: "Eggs" },
        { amount: "40 g", name: "Flour" },
        { amount: "8 g", name: "Salt" },
        { amount: "150 ml", name: "Vegetable oil, for frying" },
      ],
      steps: [
        "Grate the potatoes and onion.",
        "Squeeze out as much liquid as you can in a clean towel.",
        "Mix with the eggs, flour and salt.",
        "Heat the oil in a wide pan.",
        "Fry flat spoonfuls for 3–4 minutes on each side.",
        "Drain on paper and serve hot.",
      ],
      source,
    },
    {
      id: "chicken-schnitzel",
      title: "Chicken schnitzel",
      category: "meat",
      note: "Crisp coating, crisp wine.",
      pairingNote:
        "The lively acidity of sparkling wine lightens a golden, fried crumb.",
      kashrut: "meat",
      minutes: 30,
      difficulty: "easy",
      servings: 4,
      ingredients: [
        { amount: "4", name: "Chicken breast halves (150 g each)" },
        { amount: "60 g", name: "Flour" },
        { amount: "2", name: "Eggs, beaten" },
        { amount: "120 g", name: "Breadcrumbs" },
        { amount: "150 ml", name: "Vegetable oil, for frying" },
        { amount: "6 g", name: "Salt" },
        { amount: "1", name: "Lemon, cut into wedges" },
      ],
      steps: [
        "Flatten the chicken to about 1 cm and salt it.",
        "Set out the flour, eggs and breadcrumbs in three bowls.",
        "Coat each piece in flour, then egg, then breadcrumbs.",
        "Fry in hot oil for 3–4 minutes on each side.",
        "Drain on paper and serve with lemon.",
      ],
      source,
    },
    {
      id: "cheese-platter",
      title: "Cheese platter with grapes and honey",
      category: "cheese",
      note: "A festive match for fizz.",
      pairingNote:
        "Sparkling wine refreshes creamy and salty cheeses, while grapes and honey bring out its fruit.",
      kashrut: "dairy",
      minutes: 15,
      difficulty: "easy",
      servings: 6,
      ingredients: [
        { amount: "150 g", name: "Brie" },
        { amount: "150 g", name: "Aged hard cheese" },
        { amount: "120 g", name: "Goat's cheese" },
        { amount: "300 g", name: "Grapes" },
        { amount: "60 g", name: "Honey" },
        { amount: "80 g", name: "Walnuts" },
        { amount: "150 g", name: "Crackers" },
      ],
      steps: [
        "Take the cheeses out of the fridge 45 minutes ahead.",
        "Arrange them on a board with space between them.",
        "Add the grapes, walnuts and crackers.",
        "Serve the honey in a small bowl alongside.",
      ],
      source,
    },
  ],
};

const delay = () =>
  new Promise<void>((resolve) => setTimeout(resolve, DELAY_MS));

export const mockRecipeProvider: RecipeProvider = {
  async getFoodPairingForWine(wine): Promise<FoodPairing[]> {
    await delay();
    const type = toWineType(wine.color);
    if (!type) return [];
    return DISHES[type].map((dish) => ({
      id: dish.id,
      dish: dish.title,
      category: dish.category,
      note: dish.note,
      minutes: dish.minutes,
      kashrut: dish.kashrut,
      recipeId: dish.id,
    }));
  },

  async getRecipe(recipeId) {
    await delay();
    if (SIMULATE_RECIPE_ERROR) throw new Error("Simulated recipe error");
    const dish = Object.values(DISHES)
      .flat()
      .find((item) => item.id === recipeId);
    if (!dish) return null;
    // The list line belongs to the pairing, not to the recipe.
    const { note, ...recipe } = dish;
    return recipe;
  },
};
