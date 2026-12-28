"""Builds the app's recipe database from TheMealDB and TheCocktailDB downloads.

    python scripts/build_recipes.py            # download (if needed) and build
    python scripts/build_recipes.py --offline  # build from data/raw only

Every recipe is sorted into groups of wine style: white, red or rosé, each dry,
semi-dry, semi-sweet or sweet (sparkling wines are not part of the project).
The result is written to `src/data/recipeDatabase.json`, which the app bundles.

The sources are open web APIs meant for development and learning. Check their
terms before the app is published (see the README).
"""

from __future__ import annotations

import argparse
import json
import re
import string
import sys
import time
import urllib.request
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "backend" / "data" / "raw"
OUT = ROOT / "src" / "data" / "recipeDatabase.json"

MEAL_URL = "https://www.themealdb.com/api/json/v1/1/search.php?f={}"
COCKTAIL_URL = "https://www.thecocktaildb.com/api/json/v1/1/search.php?f={}"

GROUPS = [
    "white-dry",
    "white-semi-dry",
    "white-semi-sweet",
    "white-sweet",
    "red-dry",
    "red-semi-dry",
    "red-semi-sweet",
    "red-sweet",
    "rose-dry",
    "rose-semi-dry",
    "rose-semi-sweet",
    "rose-sweet",
]

# White and red groups: rosé groups are filled separately.
BASE_GROUPS = [g for g in GROUPS if not g.startswith("rose")]

STYLE_LABEL = {
    "white-dry": "dry white",
    "white-semi-dry": "semi-dry white",
    "white-semi-sweet": "semi-sweet white",
    "white-sweet": "sweet white",
    "red-dry": "dry red",
    "red-semi-dry": "semi-dry red",
    "red-semi-sweet": "semi-sweet red",
    "red-sweet": "sweet red",
    "rose-dry": "dry rosé",
    "rose-semi-dry": "semi-dry rosé",
    "rose-semi-sweet": "semi-sweet rosé",
    "rose-sweet": "sweet rosé",
}


# --------------------------------------------------------------------------
# Download
# --------------------------------------------------------------------------


def download() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    jobs = [("meals", MEAL_URL, string.ascii_lowercase.replace("x", "")),
            ("cocktails", COCKTAIL_URL, string.ascii_lowercase)]
    for prefix, url, letters in jobs:
        for letter in letters:
            target = RAW / f"{prefix}_{letter}.json"
            if target.exists() and target.stat().st_size > 20:
                continue
            request = urllib.request.Request(
                url.format(letter), headers={"User-Agent": "recipe-importer"}
            )
            with urllib.request.urlopen(request, timeout=40) as reply:
                target.write_bytes(reply.read())
            time.sleep(0.3)


def load_raw(prefix: str, key: str) -> list[dict]:
    items: list[dict] = []
    for path in sorted(RAW.glob(f"{prefix}_*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        items.extend(data.get(key) or [])
    return items


# --------------------------------------------------------------------------
# Text helpers
# --------------------------------------------------------------------------

FRACTIONS = {"½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125}


def parse_number(text: str) -> tuple[float | None, str]:
    """Reads "1 1/2", "½", "2-3" or "1.5" from the start. Returns (value, rest)."""
    text = text.strip()
    for sign, value in FRACTIONS.items():
        text = text.replace(sign, f" {value} ")
    text = re.sub(r"\s+", " ", text).strip()
    mixed = re.match(r"^(\d+)\s+(\d+)/(\d+)", text)
    if mixed:
        value = int(mixed.group(1)) + int(mixed.group(2)) / int(mixed.group(3))
        return value, text[mixed.end():].strip()
    fraction = re.match(r"^(\d+)/(\d+)", text)
    if fraction:
        return int(fraction.group(1)) / int(fraction.group(2)), text[fraction.end():].strip()
    simple = re.match(r"^(\d+(?:\.\d+)?)(?:\s*-\s*\d+(?:\.\d+)?)?", text)
    if simple:
        return float(simple.group(1)), text[simple.end():].strip()
    return None, text


def nice(value: float) -> str:
    if value >= 100:
        value = round(value / 5) * 5
    elif value >= 20:
        value = round(value)
    else:
        value = round(value * 2) / 2
    return str(int(value)) if value == int(value) else str(value)


def to_metric(measure: str) -> str:
    """Turns "2 cups" or "1 lb" into ml/g. Spoons and counts stay as they are."""
    if " + " in (measure or ""):
        return " + ".join(to_metric(part) for part in measure.split(" + "))
    measure = (measure or "").strip().strip(",")
    if not measure:
        return "as needed"
    # "400g/14oz" -> "400g"
    if "/" in measure and re.search(r"\d\s*(g|ml|kg|l)\b", measure.split("/")[0]):
        measure = measure.split("/")[0]
    measure = re.sub(r"\([^)]*\)", "", measure).strip()
    number, rest = parse_number(measure)
    unit_match = re.match(r"([a-zA-Z]+\.?)\s*(.*)", rest)
    if number is None or not unit_match:
        return re.sub(r"\s+", " ", measure)
    unit = unit_match.group(1).lower().rstrip(".")
    tail = unit_match.group(2).strip()
    suffix = f" {tail}" if tail and len(tail) < 18 and not tail.startswith("/") else ""
    if unit in ("cup", "cups"):
        return f"{nice(number * 240)} ml{suffix}"
    if unit in ("oz", "ounce", "ounces"):
        if tail.lower().startswith("fl"):
            return f"{nice(number * 30)} ml"
        return f"{nice(number * 28)} g{suffix}"
    if unit in ("lb", "lbs", "pound", "pounds"):
        return f"{nice(number * 450)} g{suffix}"
    if unit == "pint":
        return f"{nice(number * 570)} ml"
    if unit in ("tbs", "tbsp", "tblsp", "tbls", "tablespoon", "tablespoons"):
        return f"{nice(number)} tbsp{suffix}"
    if unit in ("tsp", "teaspoon", "teaspoons"):
        return f"{nice(number)} tsp{suffix}"
    if unit in ("g", "gram", "grams", "kg", "ml", "l", "cl"):
        if unit == "cl":
            return f"{nice(number * 10)} ml"
        short = {"gram": "g", "grams": "g"}.get(unit, unit)
        return f"{nice(number)} {short}{suffix}"
    return re.sub(r"\s+", " ", measure)


def sentence_split(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])", text) if s.strip()]


def to_steps(instructions: str) -> list[str]:
    text = (instructions or "").replace("\r", "")
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    lines = [line for line in lines if not re.fullmatch(r"(step\s*)?\d+[.):]?", line, re.I)]
    cleaned = [re.sub(r"^(step\s*\d+[:.)-]?\s*|\d+[.)]\s+)", "", line, flags=re.I) for line in lines]
    steps: list[str] = []
    for line in cleaned:
        if len(line) <= 260:
            steps.append(line)
            continue
        chunk = ""
        for sentence in sentence_split(line):
            if chunk and len(chunk) + len(sentence) > 240:
                steps.append(chunk)
                chunk = sentence
            else:
                chunk = f"{chunk} {sentence}".strip()
        if chunk:
            steps.append(chunk)
    # One long paragraph that was never split by lines.
    steps = [s for s in steps if s]
    while len(steps) > 14:
        # Merge the two shortest neighbours.
        index = min(range(len(steps) - 1), key=lambda i: len(steps[i]) + len(steps[i + 1]))
        steps[index : index + 2] = [f"{steps[index]} {steps[index + 1]}"]
    return steps


def estimate_minutes(instructions: str, step_count: int) -> int:
    total = 0
    for amount, unit in re.findall(
        r"(\d+)(?:\s*-\s*\d+)?\s*(hours?|hrs?|minutes?|mins?)\b", instructions or "", re.I
    ):
        value = int(amount)
        total += value * 60 if unit.lower().startswith("h") else value
    if total == 0:
        total = 10 + 4 * step_count
    total += 10  # preparation
    return max(10, min(round(total / 5) * 5, 360))


def title_case_first(text: str) -> str:
    text = re.sub(r"\s+", " ", text.strip())
    return text[:1].upper() + text[1:]


# --------------------------------------------------------------------------
# Dishes
# --------------------------------------------------------------------------

NOT_ALLOWED = [
    "pork", "bacon", "ham", "gammon", "prosciutto", "pancetta", "chorizo",
    "sausage", "salami", "pepperoni", "lard", "black pudding", "pigs",
    "prawn", "shrimp", "crab", "lobster", "clam", "mussel", "oyster",
    "scallop", "squid", "calamari", "octopus", "crayfish", "langoustine",
    "eel", "snail", "rabbit", "monkfish", "catfish", "hog", "pulled pork",
    "mortadella", "jamon", "speck", "kielbasa", "bratwurst", "hot dog",
    "frog", "turtle", "crawfish", "cuttlefish", "whelk", "sea urchin",
    "anchovy paste", "gelatine", "gelatin",
]
MEAT_WORDS = [
    "beef", "lamb", "mutton", "veal", "goat", "chicken", "turkey", "duck",
    "steak", "brisket", "mince", "venison", "oxtail", "meatball", "liver",
    "kidney", "tongue", "chicken stock", "beef stock", "lamb stock",
    "chicken breast", "chicken thigh", "drumstick", "ribs",
]
FISH_WORDS = [
    "salmon", "cod", "haddock", "tuna", "trout", "mackerel", "sardine",
    "herring", "sea bass", "bream", "halibut", "tilapia", "fish", "anchov",
    "kipper", "plaice", "sole", "snapper", "pollock", "hake", "smoked salmon",
]
DAIRY_WORDS = [
    "milk", "cheese", "cream", "butter", "yogurt", "yoghurt", "parmesan",
    "mozzarella", "feta", "ghee", "creme fraiche", "crème fraîche", "ricotta",
    "mascarpone", "cheddar", "gruyere", "halloumi", "custard", "cheesecake",
    "buttermilk", "paneer", "gouda", "brie", "camembert", "pecorino", "quark",
    "condensed milk", "evaporated milk", "ice cream", "sour cream",
]
DAIRY_EXCEPTIONS = [
    "peanut butter", "butter bean", "cocoa butter", "almond butter",
    "coconut milk", "almond milk", "soy milk", "coconut cream", "oat milk",
    "cream of tartar", "cream of coconut", "butternut", "buttercup",
    "cream cracker", "creamed coconut", "soya milk", "rice milk",
    "milk chocolate", "cashew cream", "nut butter", "sunflower butter",
    "chocolate", "ice cream cone",
]
SPICY = [
    "chilli", "chili", "curry", "harissa", "jalapeno", "jalapeño", "cayenne",
    "sriracha", "garam masala", "tabasco", "chipotle", "scotch bonnet",
    "gochujang", "szechuan", "sichuan", "peri peri", "jerk", "masala",
    "tandoori", "vindaloo", "korma", "paprika", "madras", "wasabi", "tikka",
]
SWEETISH = [
    "honey", "brown sugar", "hoisin", "teriyaki", "barbecue", "bbq", "maple",
    "sweet chilli", "ketchup", "apricot", "pineapple", "mango", "coconut milk",
    "plum", "mirin", "orange", "cranberry", "pomegranate", "peach", "apple",
    "raisin", "sultana", "date", "fig ", "jam", "marmalade", "molasses",
    "treacle", "sweet and sour", "tamarind",
]
TOMATO = ["tomato", "passata", "marinara", "ragu"]
EARTHY = [
    "mushroom", "lentil", "beetroot", "beet ", "aubergine", "eggplant",
    "black bean", "kidney bean", "red wine", "balsamic", "chickpea",
    "pumpkin", "squash", "truffle", "red cabbage", "sweet potato",
]
FRESH = [
    "lemon", "lime", "dill", "parsley", "chive", "mint", "cucumber",
    "asparagus", "pea", "spinach", "courgette", "zucchini", "fennel",
    "leek", "basil", "artichoke", "yoghurt", "yogurt", "caper",
]
CREAMY = ["cream", "cheese", "butter", "milk", "parmesan", "mozzarella", "béchamel", "bechamel", "mayonnaise"]


_PATTERNS: dict[str, re.Pattern[str]] = {}


def _pattern(word: str) -> re.Pattern[str]:
    word = word.strip()
    if word not in _PATTERNS:
        # Short words must match whole words ("ham" is not "graham").
        tail = r"(?:s|es)?\b" if len(word) <= 4 else ""
        _PATTERNS[word] = re.compile(r"\b" + re.escape(word) + tail)
    return _PATTERNS[word]


def has(words: list[str], text: str) -> bool:
    return any(_pattern(word).search(text) for word in words)


def clean_for_dairy(text: str) -> str:
    for phrase in DAIRY_EXCEPTIONS:
        text = text.replace(phrase, " ")
    return text


def merge_repeats(pairs: list[tuple[str, str]]) -> list[tuple[str, str]]:
    """"Olive oil 4 tbsp" and "Olive oil drizzle" become one line."""
    merged: dict[str, tuple[str, list[str]]] = {}
    for name, measure in pairs:
        key = name.lower()
        if key in merged:
            merged[key][1].append(measure)
        else:
            merged[key] = (name, [measure])
    return [(name, " + ".join(m for m in measures if m)) for name, measures in merged.values()]


def ingredient_pairs(meal: dict, count: int = 20, key: str = "strIngredient", measure_key: str = "strMeasure") -> list[tuple[str, str]]:
    pairs: list[tuple[str, str]] = []
    for index in range(1, count + 1):
        name = (meal.get(f"{key}{index}") or "").strip()
        if not name:
            continue
        pairs.append((name, (meal.get(f"{measure_key}{index}") or "").strip()))
    return merge_repeats(pairs)


# Reasons: key -> (short line for the list, a longer sentence for the recipe page)
REASONS = {
    "tannin-meat": (
        "Tannins love fat and protein.",
        "The firm tannins of a dry red wine soften against the fat and protein of the meat, and the meat makes the wine taste rounder.",
    ),
    "sweet-sauce-red": (
        "Soft tannins suit a sweet glaze.",
        "A semi-dry red has softer tannins and a touch of fruit sweetness, so it keeps up with the sweet and savoury sauce instead of tasting bitter.",
    ),
    "spice-red": (
        "Fruity red calms the heat.",
        "A semi-dry red with ripe fruit and low tannin calms the heat of the spices, while a very dry, tannic red would make them feel hotter.",
    ),
    "tomato-red": (
        "Acidity meets acidity.",
        "Tomato has high acidity, so it needs a wine with lively acidity of its own. A dry red with bright cherry notes does that well.",
    ),
    "earthy-red": (
        "Earthy dish, earthy red.",
        "The earthy, savoury flavours of this dish echo the forest-floor and spice notes that a dry red wine often has.",
    ),
    "red-wine-dish": (
        "Cooked with the same kind of wine.",
        "Wine in the pot links the dish to the glass: the same style of wine in both makes the flavours feel like one meal.",
    ),
    "light-red-poultry": (
        "Light red, light meat.",
        "Poultry in a savoury sauce is not heavy enough for a big red. A softer, fruit-led red keeps the balance.",
    ),
    "fresh-white": (
        "Crisp acidity refreshes.",
        "The crisp acidity of a dry white wine cuts through richness and lifts fresh flavours such as lemon and herbs.",
    ),
    "creamy-white": (
        "Acidity cuts the cream.",
        "A dry white with good acidity cuts through the creamy, buttery texture and cleans the palate between bites.",
    ),
    "fish-white": (
        "Light and clean with fish.",
        "Delicate fish needs a light, dry white that will not overpower it. The acidity works like a squeeze of lemon.",
    ),
    "poultry-white": (
        "A classic with poultry.",
        "Chicken and turkey are mild, so a dry white with gentle fruit and acidity supports them without hiding them.",
    ),
    "veg-white": (
        "Green flavours, crisp wine.",
        "Vegetable and herb flavours are best with a dry white that is fresh and not oaky.",
    ),
    "spice-off-dry": (
        "A little sweetness tames heat.",
        "Residual sugar in a semi-dry or semi-sweet white softens chilli heat, and the fruit stays bright next to the spices.",
    ),
    "sweet-fruit-white": (
        "Fruit meets fruit.",
        "The sweetness of fruit or coconut in the dish needs a wine that is at least as sweet, otherwise the wine tastes thin and sour.",
    ),
    "asian-white": (
        "Sweet, salty, sour in balance.",
        "Sweet-and-salty sauces are easiest with a semi-dry white whose gentle sweetness balances the salt and acidity.",
    ),
    "dessert-chocolate": (
        "Dark and sweet together.",
        "Chocolate, coffee and caramel are bitter-sweet, and a sweet red wine with dark-berry flavours matches their depth.",
    ),
    "dessert-berry": (
        "Berries love berries.",
        "Red berries and cherries in the dessert echo the fruit in a semi-sweet red wine, which stays fresher than a very sweet one.",
    ),
    "dessert-cream": (
        "Rich and honeyed.",
        "Creamy, honeyed and baked desserts pair with a sweet white wine whose sugar and acidity balance the richness.",
    ),
    "dessert-fruit": (
        "Light fruit, light sweetness.",
        "Citrus, apple and pear desserts are lighter, so a semi-sweet white with fresh acidity matches without being heavy.",
    ),
    "rose-fresh": (
        "Light and fresh, like the wine.",
        "A dry rosé is crisp and delicate with a hint of red berries, so it keeps mild fish, poultry, vegetables and salads fresh without covering their flavour.",
    ),
    "rose-tomato": (
        "Rosé loves tomato.",
        "Tomato brings acidity and a touch of sweetness. A dry rosé has the acidity of a white and the red fruit of a red, so it meets the dish halfway.",
    ),
    "rose-cheese": (
        "Cheese and rosé.",
        "Fresh and salty cheeses, such as feta or goat cheese, are cut by the acidity of a rosé, and its red fruit adds a little sweetness against the salt.",
    ),
    "rose-spice": (
        "Gentle fruit calms mild heat.",
        "A semi-dry rosé has ripe red fruit and a touch of sugar, which softens spices and keeps the heat friendly.",
    ),
    "rose-sweet-sauce": (
        "Sweet and savoury sauce, soft rosé.",
        "A semi-dry rosé is light enough not to fight a sweet-and-savoury sauce, and its fruit echoes the sweetness.",
    ),
    "rose-dessert": (
        "Berries and fruit, pink and light.",
        "A semi-sweet rosé tastes of strawberries and cherries and is light, so it matches fruit desserts without making them heavy.",
    ),
    "rose-dessert-sweet": (
        "A sweet pink treat.",
        "A sweet rosé is a berry-scented dessert wine. It needs a dessert that is at least as sweet as the wine, such as red berries or creamy fruit.",
    ),
    "cheese-white": (
        "Cheese and white wine.",
        "Cheese is salty and rich, which a fruity white wine with gentle sweetness balances nicely.",
    ),
}


def classify_dish(meal: dict, pairs: list[tuple[str, str]], text: str, kind: str) -> list[tuple[str, str]]:
    """Returns [(group, reason key), ...] with the best match first."""
    title = meal["strMeal"].lower()
    # Side ingredients (garnish, a drizzle) must not decide the pairing, so
    # sweet, tomato, earthy, fresh and creamy look at the title and the first
    # eight ingredients only. Heat is judged from everything.
    main = " ".join([title] + [name.lower() for name, _ in pairs[:8]])
    spicy = has(SPICY, text)
    sweetish = has(SWEETISH, main)
    tomato = has(TOMATO, main)
    earthy = has(EARTHY, main)
    fresh = has(FRESH, main)
    creamy = has(CREAMY, clean_for_dairy(main))
    red_wine_in_dish = "red wine" in text
    white_wine_in_dish = "white wine" in text
    fits: list[tuple[str, str]] = []

    def add(group: str, reason: str) -> None:
        if all(group != existing for existing, _ in fits):
            fits.append((group, reason))

    category = meal["strCategory"]

    if kind == "dessert":
        chocolate = has(["chocolate", "cocoa", "coffee", "espresso", "caramel", "toffee", "treacle", "molasses", "brownie", "fudge", "walnut", "pecan", "date"], text)
        berries = has(["strawberr", "raspberr", "blackberr", "cherr", "blueberr", "cranberr", "plum", "jam", "berry", "berries", "rhubarb", "currant", "pomegranate"], text)
        rich = has(["honey", "custard", "cream", "condensed milk", "syrup", "baklava", "tart", "cheesecake", "pudding", "vanilla", "sugar pie", "flan", "meringue", "maple", "banoffee", "tatin"], text)
        light = has(["lemon", "lime", "apple", "pear", "peach", "orange", "apricot", "mango", "banana", "pineapple", "coconut", "pancake", "crumble", "poached"], text)
        if chocolate and not berries:
            add("red-sweet", "dessert-chocolate")
            add("red-semi-sweet", "dessert-chocolate")
            if rich:
                add("white-sweet", "dessert-cream")
        elif berries:
            add("red-semi-sweet", "dessert-berry")
            if chocolate:
                add("red-sweet", "dessert-chocolate")
            if rich:
                add("white-semi-sweet", "dessert-fruit")
        elif rich and not light:
            add("white-sweet", "dessert-cream")
            add("white-semi-sweet", "dessert-cream")
        elif light:
            add("white-semi-sweet", "dessert-fruit")
            if rich:
                add("white-sweet", "dessert-cream")
        else:
            add("white-semi-sweet", "dessert-fruit")
            add("white-sweet", "dessert-cream")
        return fits

    if kind == "meat":
        poultry = has(["chicken", "turkey"], title) or (has(["chicken", "turkey"], text) and not has(["beef", "lamb", "goat"], text))
        duck = "duck" in text
        if poultry and not duck:
            if sweetish or spicy:
                add("white-semi-dry", "asian-white")
                if spicy:
                    add("white-semi-sweet", "spice-off-dry")
                if tomato or red_wine_in_dish:
                    add("red-semi-dry", "light-red-poultry")
            elif red_wine_in_dish or tomato or earthy:
                add("red-semi-dry", "light-red-poultry")
                add("white-dry", "poultry-white")
            else:
                add("white-dry", "creamy-white" if creamy else "poultry-white")
                if tomato:
                    add("red-semi-dry", "light-red-poultry")
            return fits
        # Red meat, duck, offal.
        if spicy or sweetish:
            add("red-semi-dry", "spice-red" if spicy else "sweet-sauce-red")
            if spicy and sweetish:
                add("red-semi-sweet", "sweet-sauce-red")
            if not sweetish:
                add("red-dry", "tannin-meat")
        else:
            add("red-dry", "red-wine-dish" if red_wine_in_dish else ("tomato-red" if tomato else "tannin-meat"))
            if tomato:
                add("red-semi-dry", "tomato-red")
        return fits

    if kind == "fish":
        if spicy or sweetish:
            add("white-semi-dry", "asian-white" if sweetish else "spice-off-dry")
            if spicy:
                add("white-semi-sweet", "spice-off-dry")
            if not sweetish:
                add("white-dry", "fish-white")
        else:
            add("white-dry", "creamy-white" if creamy else "fish-white")
            if white_wine_in_dish or fresh:
                add("white-dry", "fish-white")
            if tomato:
                add("red-semi-dry", "light-red-poultry")
        return fits

    # Vegetarian, vegan, pasta, sides, starters, other.
    cheesy = has(["cheese", "feta", "halloumi", "parmesan", "mozzarella", "ricotta", "paneer", "brie"], clean_for_dairy(text))
    if spicy or has(["coconut", "peanut", "satay"], text):
        add("white-semi-dry", "spice-off-dry")
        if spicy:
            add("white-semi-sweet", "spice-off-dry")
    elif sweetish:
        add("white-semi-dry", "sweet-fruit-white")
        if earthy:
            add("red-semi-dry", "sweet-sauce-red")
    elif tomato or earthy or red_wine_in_dish:
        add("red-dry", "tomato-red" if tomato and not earthy else "earthy-red")
        if tomato:
            add("red-semi-dry", "tomato-red")
    elif cheesy:
        add("white-dry", "cheese-white" if category != "Pasta" else "creamy-white")
        add("white-semi-dry", "cheese-white")
    else:
        add("white-dry", "creamy-white" if creamy else "veg-white")
        if fresh:
            add("white-semi-dry", "veg-white")
    return fits


def rose_fits(fits: list[tuple[str, str]], kind: str, text: str) -> list[tuple[str, str]]:
    """Rosé groups for a dish, derived from its white and red pairings: rosé likes
    fresh, tomato, mild-spice and berry flavours, and avoids cream and heavy
    tannic meat."""
    out: list[tuple[str, str]] = []
    # Red meat, duck and offal are left to red wine; poultry may take a rosé.
    red_meat = kind == "meat" and not any(reason in ("poultry-white", "asian-white", "light-red-poultry", "spice-off-dry") for _, reason in fits)
    heavy_dessert = has(["chocolate", "cocoa", "coffee", "espresso", "caramel", "toffee", "treacle", "molasses"], text)
    if red_meat:
        return out

    def add(group: str, reason: str) -> None:
        if all(group != existing for existing, _ in out):
            out.append((group, reason))

    for group, reason in fits:
        if group == "white-dry" and reason in ("fish-white", "poultry-white", "veg-white"):
            add("rose-dry", "rose-fresh")
        elif group in ("white-dry", "white-semi-dry") and reason == "cheese-white":
            add("rose-dry", "rose-cheese")
        elif group in ("red-dry", "red-semi-dry") and reason in ("tomato-red", "light-red-poultry"):
            add("rose-dry", "rose-tomato")
        elif group == "white-semi-dry" and reason in ("asian-white", "sweet-fruit-white", "veg-white"):
            add("rose-semi-dry", "rose-sweet-sauce")
        elif group == "red-semi-dry" and reason == "sweet-sauce-red":
            add("rose-semi-dry", "rose-sweet-sauce")
        elif group in ("white-semi-dry", "white-semi-sweet", "red-semi-dry") and reason in ("spice-off-dry", "spice-red"):
            add("rose-semi-dry", "rose-spice")
            if group == "white-semi-sweet":
                add("rose-semi-sweet", "rose-spice")
        elif group in ("white-semi-sweet", "red-semi-sweet") and reason in ("dessert-fruit", "dessert-berry"):
            add("rose-semi-sweet", "rose-dessert")
            add("rose-sweet", "rose-dessert-sweet")
        elif group == "white-sweet" and reason == "dessert-cream" and not heavy_dessert:
            add("rose-sweet", "rose-dessert-sweet")
    return out


def build_dishes(meals: list[dict]) -> dict[str, dict]:
    dishes: dict[str, dict] = {}
    seen_titles: set[str] = set()
    skipped: Counter[str] = Counter()
    for meal in meals:
        title = (meal.get("strMeal") or "").strip()
        if not title or title.lower() in seen_titles:
            skipped["duplicate"] += 1
            continue
        category = meal.get("strCategory") or ""
        if category in ("Pork", "Breakfast"):
            skipped[category] += 1
            continue

        pairs = ingredient_pairs(meal)
        text = " ".join([title.lower()] + [name.lower() for name, _ in pairs])
        if has(NOT_ALLOWED, text):
            skipped["not allowed ingredient"] += 1
            continue
        steps = to_steps(meal.get("strInstructions") or "")
        if len(pairs) < 3 or len(steps) < 2 or len(" ".join(steps)) < 120:
            skipped["too short"] += 1
            continue

        is_meat = has(MEAT_WORDS, text)
        is_fish = has(FISH_WORDS, text)
        is_dairy = has(DAIRY_WORDS, clean_for_dairy(text))
        if (is_meat and is_dairy) or (is_meat and is_fish):
            skipped["meat with dairy or fish"] += 1
            continue
        kashrut = "meat" if is_meat else "dairy" if is_dairy else "parve"

        if category == "Dessert":
            kind = "dessert"
        elif category in ("Beef", "Lamb", "Goat", "Chicken"):
            kind = "meat"
        elif category == "Seafood":
            kind = "fish"
        elif is_meat:
            kind = "meat"
        elif is_fish:
            kind = "fish"
        else:
            kind = "veg"

        fits = classify_dish(meal, pairs, text, kind)
        if not fits:
            skipped["no pairing"] += 1
            continue
        fits = fits + rose_fits(fits, kind, text)

        dish_category = {
            "meat": "meat",
            "fish": "fish",
            "dessert": "dessert",
        }.get(kind)
        if dish_category is None:
            dish_category = (
                "cheese"
                if has(["cheese", "feta", "halloumi", "paneer"], clean_for_dairy(title.lower()))
                else "vegetarian"
            )

        count = len(pairs)
        difficulty = "easy" if count <= 8 and len(steps) <= 5 else "medium" if count <= 14 and len(steps) <= 9 else "hard"
        recipe_id = f"mealdb-{meal['idMeal']}"
        primary_reason = fits[0][1]
        record = {
            "id": recipe_id,
            "title": title_case_first(re.sub(r"\s+recipe$", "", title, flags=re.I)),
            "category": dish_category,
            "note": REASONS[primary_reason][0],
            "pairingNote": REASONS[primary_reason][1],
            "kashrut": kashrut,
            "minutes": estimate_minutes(meal.get("strInstructions") or "", len(steps)),
            "difficulty": difficulty,
            "servings": 4,
            "ingredients": [
                {"name": title_case_first(name), "amount": to_metric(measure)}
                for name, measure in pairs
            ],
            "steps": steps,
            "source": {
                "name": "TheMealDB",
                "url": f"https://www.themealdb.com/meal/{meal['idMeal']}",
                "fetchedAt": date.today().isoformat(),
            },
            "fits": {group: reason for group, reason in fits},
        }
        if meal.get("strMealThumb"):
            record["imageUrl"] = meal["strMealThumb"] + "/medium"
        dishes[recipe_id] = record
        seen_titles.add(title.lower())
    print("dishes kept:", len(dishes), "| skipped:", dict(skipped))
    return dishes


# --------------------------------------------------------------------------
# Cocktails
# --------------------------------------------------------------------------

SPARKLING = ["champagne", "prosecco", "sparkling", "cava", "spumante", "cremant"]
DARK_SPIRITS = ["whiskey", "whisky", "bourbon", "scotch", "rye", "brandy", "cognac", "dark rum", "aged rum", "armagnac", "calvados", "sherry", "port", "red wine", "madeira"]
BITTER = ["campari", "aperol", "bitters", "vermouth", "amaro", "fernet", "absinthe", "cynar", "angostura"]
SWEET_LIQUEUR = ["amaretto", "kahlua", "baileys", "creme de", "crème de", "grand marnier", "liqueur", "schnapps", "grenadine", "syrup", "honey", "sugar", "nectar", "cointreau", "triple sec", "curacao", "curaçao", "sambuca", "frangelico", "midori", "chambord", "disaronno", "drambuie", "benedictine", "chartreuse", "maraschino", "cherry brandy", "cassis", "limoncello", "coconut"]
CREAMY_C = ["cream", "milk", "egg", "ice-cream", "ice cream", "coconut cream", "yoghurt", "yogurt"]
COFFEE_CHOC = ["coffee", "espresso", "chocolate", "cocoa", "kahlua", "tia maria", "mocha"]
RED_FRUIT = ["cherry", "raspberr", "strawberr", "blackberr", "cranberr", "blueberr", "grenadine", "cassis", "chambord", "pomegranate", "red wine", "port", "berry"]
CITRUS = ["lemon", "lime", "grapefruit", "orange juice", "orange peel", "bergamot"]
FIZZ = ["soda", "tonic", "ginger ale", "ginger beer", "club soda", "sparkling water", "lemonade", "seltzer"]
JUICE = ["pineapple", "peach", "apple juice", "mango", "passion", "orange juice", "cranberry juice", "apricot", "guava", "lychee", "melon", "banana"]
HERBAL = ["mint", "basil", "cucumber", "rosemary", "thyme", "elderflower", "ginger", "celery"]


YOUR_WINE = re.compile(r"(dry |sweet )?(red|white|rose|rosé) wine", re.I)

COCKTAIL_REASONS = {
    "white-dry": "A dry, crisp drink for a dry white wine: both are light and acidic, so one does not tire the palate for the other.",
    "white-semi-dry": "Gentle fruit and just a little sweetness, like a semi-dry white wine, so the two feel related.",
    "white-semi-sweet": "Fruity and softly sweet, which matches the ripe fruit of a semi-sweet white wine.",
    "white-sweet": "Rich and sweet, a dessert-style drink that suits the honeyed style of a sweet white wine.",
    "red-dry": "Strong, dry and a little bitter, close to the structure of a dry red wine.",
    "red-semi-dry": "Warm and rounded with a hint of sweetness, like a soft semi-dry red.",
    "red-semi-sweet": "Dark fruit and gentle sweetness that echo a semi-sweet red wine.",
    "red-sweet": "Dark, sweet and rich, in the spirit of a sweet red or port-style wine.",
    "rose-dry": "Light, fresh and not sweet, like a dry rosé: both are crisp and refreshing.",
    "rose-semi-dry": "Soft red fruit and a little sweetness, which matches the berry notes of a semi-dry rosé.",
    "rose-semi-sweet": "Fruity and gently sweet, in the same pink-fruit spirit as a semi-sweet rosé.",
    "rose-sweet": "Sweet and fruity, an easy pink-fruit drink for a sweet rosé.",
}


# Names that don't belong in a family-friendly wine app.
CRUDE_NAMES = re.compile(
    r"\b(orgasm|orgasms|sex|sexy|nipple|sperm|blow\s?job|dick|cock|pussy|bitch|whore|slut|hooker|fuck\w*|bastard|screw|naked|virgin|b-52|horny|tits?|ass|bollock\w*|sloppy|smut)\b",
    re.I,
)


def contains_any(words: list[str], items: list[str]) -> int:
    return sum(1 for item in items if any(word in item for word in words))


def cocktail_measure(measure: str) -> str:
    measure = (measure or "").strip()
    if not measure:
        return "to taste"
    number, rest = parse_number(measure)
    unit = re.match(r"([a-zA-Z]+)\.?\s*(.*)", rest)
    if number is not None and unit:
        word = unit.group(1).lower()
        if word in ("oz", "ounce", "ounces"):
            return f"{nice(number * 30)} ml"
        if word == "shot" or word == "shots":
            return f"{nice(number * 45)} ml"
        if word in ("jigger", "jiggers"):
            return f"{nice(number * 45)} ml"
        if word == "part" or word == "parts":
            return f"{nice(number)} part{'s' if number != 1 else ''}"
    return to_metric(measure)


def classify_cocktail(drink: dict, names: list[str]) -> tuple[str, int] | None:
    """Returns (group, strength of the fit), or None to leave the drink out."""
    items = [name.lower() for name in names]
    blob = " ".join(items)
    if has(SPARKLING, blob):
        return None
    wine_based = any(re.search(r"\b(wine|port|sherry|madeira)\b", item) for item in items)

    dark = contains_any(DARK_SPIRITS, items)
    bitter = contains_any(BITTER, items)
    sweet = contains_any(SWEET_LIQUEUR, items)
    creamy = contains_any(CREAMY_C, items)
    coffee = contains_any(COFFEE_CHOC, items)
    red_fruit = contains_any(RED_FRUIT, items)
    citrus = contains_any(CITRUS, items)
    fizz = contains_any(FIZZ, items)
    juice = contains_any(JUICE, items)
    herbal = contains_any(HERBAL, items)

    red = dark + bitter + coffee + red_fruit >= 2 or dark >= 1 and not citrus
    red = red or coffee >= 1
    red = red or any("red wine" in item or "port" == item for item in items)
    if any("white wine" in item or item in ("sherry",) for item in items):
        red = False

    sweetness = sweet + creamy + coffee + (1 if juice >= 2 else 0)
    drying = bitter + fizz + (1 if citrus and not sweet else 0) + herbal
    if sweetness >= 4:
        level = "sweet"
    elif sweetness >= 2:
        level = "semi-sweet"
    elif sweetness == 1 or juice or (citrus and sweet):
        level = "semi-dry"
    else:
        level = "dry"
    if drying >= 3 and sweetness <= 2 and level in ("semi-sweet",):
        level = "semi-dry"
    colour = "red" if red else "white"
    if colour == "red" and level == "dry" and dark + bitter == 0:
        colour = "white"
    strength = abs(sweetness - drying) + (2 if wine_based else 0)
    return f"{colour}-{level}", strength


def rosy_score(names: list[str]) -> int:
    """How well a drink suits rosé: light and fruity, with no dark spirit, coffee,
    cream or strong bitters. 0 means it does not suit."""
    items = [name.lower() for name in names]
    if contains_any(DARK_SPIRITS, items) or contains_any(COFFEE_CHOC, items):
        return 0
    if contains_any(CREAMY_C, items) or contains_any(BITTER, items) >= 2:
        return 0
    if contains_any(["advocaat", "eggnog", "chartreuse", "benedictine", "absinthe", "sambuca", "fernet", "amaro", "jagermeister", "drambuie"], items):
        return 0
    return (
        2 * contains_any(RED_FRUIT, items)
        + contains_any(CITRUS, items)
        + contains_any(HERBAL, items)
        + (1 if contains_any(JUICE, items) else 0)
    )


def build_cocktails(drinks: list[dict]) -> dict[str, dict]:
    cocktails: dict[str, dict] = {}
    seen: set[str] = set()
    skipped: Counter[str] = Counter()
    for drink in drinks:
        name = (drink.get("strDrink") or "").strip()
        category = drink.get("strCategory") or ""
        if not name or name.lower() in seen:
            skipped["duplicate"] += 1
            continue
        if CRUDE_NAMES.search(name):
            skipped["crude name"] += 1
            continue
        if category not in ("Ordinary Drink", "Cocktail", "Punch / Party Drink", "Coffee / Tea", "Cocoa"):
            skipped[category or "no category"] += 1
            continue
        pairs = ingredient_pairs(drink, count=15, measure_key="strMeasure")
        steps = to_steps(drink.get("strInstructions") or "")
        if len(pairs) < 2 or not steps:
            skipped["too short"] += 1
            continue
        result = classify_cocktail(drink, [n for n, _ in pairs])
        if result is None:
            skipped["sparkling"] += 1
            continue
        group, strength = result
        # Only a plainly red or white wine can stand for the user's bottle: "Wine"
        # alone may be ginger wine, rice wine and so on.
        wine_names = [n for n, _ in pairs if YOUR_WINE.fullmatch(n.strip())]
        record_id = f"cocktaildb-{drink['idDrink']}"
        is_wine = bool(wine_names)
        record = {
            "id": record_id,
            "name": title_case_first(name),
            "wineType": group.split("-")[0],
            "description": (
                "Made with wine."
                if is_wine
                else COCKTAIL_REASONS[group].split(":")[0].split(",")[0]
            )[:120],
            "pairingNote": COCKTAIL_REASONS[group],
            "glass": (drink.get("strGlass") or "Glass").strip(),
            "minutes": 5 if len(steps) <= 3 else 10,
            "difficulty": "easy" if len(pairs) <= 5 else "medium",
            "servings": "1",
            "ingredients": [
                {
                    "name": title_case_first(n),
                    "amount": cocktail_measure(m),
                    **({"isWine": True} if YOUR_WINE.fullmatch(n.strip()) else {}),
                }
                for n, m in pairs
            ],
            "steps": steps,
            "source": {
                "name": "TheCocktailDB",
                "url": f"https://www.thecocktaildb.com/drink/{drink['idDrink']}",
                "fetchedAt": date.today().isoformat(),
            },
            "alcoholic": drink.get("strAlcoholic") != "Non alcoholic",
            "fits": [group],
            "_strength": strength,
            "_rosy": rosy_score([n for n, _ in pairs]),
        }
        if drink.get("strDrinkThumb"):
            record["imageUrl"] = drink["strDrinkThumb"] + "/medium"
        cocktails[record_id] = record
        seen.add(name.lower())
    print("cocktails kept:", len(cocktails), "| skipped:", dict(skipped))
    return cocktails


MAX_COCKTAILS_PER_GROUP = 40


def balance_cocktails(cocktails: dict[str, dict]) -> dict[str, dict]:
    """Keeps the clearest drinks of each group (wine drinks first) and gives
    thin groups the best neighbours from the groups that are too full."""
    by_group: dict[str, list[dict]] = defaultdict(list)
    for record in cocktails.values():
        by_group[record["fits"][0]].append(record)
    chosen: dict[str, dict] = {}
    for group in BASE_GROUPS:
        ranked = sorted(
            by_group[group],
            key=lambda r: (not any(i.get("isWine") for i in r["ingredients"]), -r["_strength"], r["name"]),
        )
        for record in ranked[:MAX_COCKTAILS_PER_GROUP]:
            chosen[record["id"]] = record
    # A thin group may also take drinks from the neighbour of the same colour.
    neighbours = {
        "white-dry": ["white-semi-dry"], "white-semi-dry": ["white-dry", "white-semi-sweet"],
        "white-semi-sweet": ["white-semi-dry", "white-sweet"], "white-sweet": ["white-semi-sweet"],
        "red-dry": ["red-semi-dry"], "red-semi-dry": ["red-dry", "red-semi-sweet"],
        "red-semi-sweet": ["red-semi-dry", "red-sweet"], "red-sweet": ["red-semi-sweet"],
    }
    for group in BASE_GROUPS:
        count = sum(1 for r in chosen.values() if group in r["fits"])
        if count >= 15:
            continue
        for neighbour in neighbours[group]:
            for record in sorted(by_group[neighbour], key=lambda r: -r["_strength"]):
                if group not in record["fits"] and record["id"] in chosen:
                    record["fits"].append(group)
                    count += 1
                    if count >= 15:
                        break
            if count >= 15:
                break
    add_rose_cocktails(cocktails, chosen)
    for record in chosen.values():
        record.pop("_strength", None)
        record.pop("_rosy", None)
    return chosen


ROSE_LEVELS = ["dry", "semi-dry", "semi-sweet", "sweet"]
ROSE_COCKTAILS_PER_GROUP = 30


def add_rose_cocktails(cocktails: dict[str, dict], chosen: dict[str, dict]) -> None:
    """Rosé groups take light, fruity drinks from the whole pool, the ones of the
    same sweetness first and then the neighbouring sweetness."""
    for index, level in enumerate(ROSE_LEVELS):
        group = f"rose-{level}"
        near = [level] + [ROSE_LEVELS[i] for i in (index - 1, index + 1) if 0 <= i < len(ROSE_LEVELS)]
        candidates = [r for r in cocktails.values() if r["_rosy"] >= 1 and r["fits"][0].split("-", 1)[1] in near]
        candidates.sort(
            key=lambda r: (
                r["fits"][0].split("-", 1)[1] != level,
                not any(i.get("isWine") for i in r["ingredients"]),
                -r["_rosy"],
                r["name"],
            )
        )
        for record in candidates[:ROSE_COCKTAILS_PER_GROUP]:
            if group not in record["fits"]:
                record["fits"].append(group)
            chosen[record["id"]] = record


# --------------------------------------------------------------------------


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    arguments = parser.parse_args()
    if not arguments.offline:
        download()

    dishes = build_dishes(load_raw("meals", "meals"))
    cocktails = balance_cocktails(build_cocktails(load_raw("cocktails", "drinks")))

    groups: dict[str, dict[str, list[str]]] = {g: {"dishes": [], "cocktails": []} for g in GROUPS}
    for dish in dishes.values():
        for group in dish["fits"]:
            groups[group]["dishes"].append(dish["id"])
    for cocktail in cocktails.values():
        for group in cocktail["fits"]:
            groups[group]["cocktails"].append(cocktail["id"])

    print()
    print(f"{'group':18} dishes cocktails")
    for group in GROUPS:
        print(f"{group:18} {len(groups[group]['dishes']):6} {len(groups[group]['cocktails']):9}")
    total = len(dishes) + len(cocktails)
    print(f"total recipes: {total} ({len(dishes)} dishes, {len(cocktails)} cocktails)")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        json.dumps(
            {
                "version": 1,
                "groups": groups,
                "cocktailNotes": COCKTAIL_REASONS,
                "reasons": {
                    key: {"note": note, "pairingNote": long}
                    for key, (note, long) in REASONS.items()
                },
                "dishes": dishes,
                "cocktails": cocktails,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        ),
        encoding="utf-8",
    )
    print("written:", OUT, f"({OUT.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
