import {
  COLOR_OPTIONS,
  SWEETNESS_LABELS,
  SWEETNESS_OPTIONS,
} from "@/constants/taste";
import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import { createStoredList, createStoredValue } from "@/services/storedValue";
import type { SearchRequest, TasteDraft, TasteProfile } from "@/types/search";

// TODO: Send the result of buildQuery() as the "query" field of POST /scan.

const MAX_RECENT_SEARCHES = 5;

function parseTasteProfile(data: unknown): TasteProfile | null {
  const profile = data as Partial<TasteProfile> | null;
  if (
    typeof profile?.text !== "string" ||
    typeof profile.updatedAt !== "string" ||
    !Array.isArray(profile.colors) ||
    !Array.isArray(profile.sweetness)
  ) {
    return null;
  }
  return {
    text: profile.text,
    colors: COLOR_OPTIONS.filter((color) => profile.colors?.includes(color)),
    sweetness: SWEETNESS_OPTIONS.filter((level) =>
      profile.sweetness?.includes(level),
    ),
    kosherOnly: profile.kosherOnly === true,
    updatedAt: profile.updatedAt,
  };
}

/** `null` means no taste has been saved yet. */
export const tasteProfileStore = createStoredValue<TasteProfile | null>({
  key: "tasteProfile:v1",
  fallback: null,
  parse: parseTasteProfile,
});

/** Newest first. */
export const recentSearchesStore = createStoredList(
  "recentSearches:v1",
  (value): value is string => typeof value === "string",
);

export function getTasteProfile(): Promise<TasteProfile | null> {
  return tasteProfileStore.load();
}

export async function saveTasteProfile(draft: TasteDraft): Promise<void> {
  await tasteProfileStore.update(() => ({
    ...draft,
    text: draft.text.trim(),
    updatedAt: new Date().toISOString(),
  }));
}

export async function clearTasteProfile(): Promise<void> {
  await tasteProfileStore.update(() => null);
}

export function getRecentSearches(): Promise<string[]> {
  return recentSearchesStore.load();
}

export async function saveRecentSearch(text: string): Promise<void> {
  const search = text.trim();
  if (!search) return;

  await recentSearchesStore.update((recent) =>
    [
      search,
      ...recent.filter(
        (item) => item.toLowerCase() !== search.toLowerCase(),
      ),
    ].slice(0, MAX_RECENT_SEARCHES),
  );
}

/** "Red, dry, kosher" for the selected chips. */
function describeChips(profile: TasteProfile): string {
  const words = [
    ...profile.colors.map((color) => WINE_TYPE_LABELS[color]),
    ...profile.sweetness.map((level) => SWEETNESS_LABELS[level]),
    ...(profile.kosherOnly ? ["Kosher"] : []),
  ]
    .join(", ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Merges the chips and texts into one natural-language query. */
export function buildQuery(
  request: SearchRequest,
  profile: TasteProfile | null | undefined,
): string {
  const parts: string[] = [];
  const isOneOff = request.source === "oneOff";

  if (profile && (!isOneOff || request.useProfile)) {
    parts.push(describeChips(profile), profile.text);
  }
  // For a profile search the text is already included above.
  if (isOneOff || !profile) {
    parts.push(request.text);
  }

  return parts
    .map((part) => part.trim().replace(/[.\s]+$/, ""))
    .filter(Boolean)
    .reduce((query, part) => {
      if (!query) return part;
      return `${query}${/[!?]$/.test(query) ? " " : ". "}${part}`;
    }, "");
}
