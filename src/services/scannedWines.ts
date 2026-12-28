/**
 * Wines found by scanning, kept on the phone so that Bottle info, history and
 * favorites can still show them later.
 */
import { createStoredValue } from "@/services/storedValue";
import type { ScannedWine } from "@/types/match";

const MAX_WINES = 500;

function isScannedWine(value: unknown): value is ScannedWine {
  const wine = value as Partial<ScannedWine> | null;
  return (
    typeof wine?.id === "string" &&
    typeof wine.name === "string" &&
    typeof wine.winery === "string" &&
    typeof wine.description === "string"
  );
}

const scannedWinesStore = createStoredValue<ScannedWine[]>({
  key: "wines:scanned:v1",
  fallback: [],
  parse: (data) => (Array.isArray(data) ? data.filter(isScannedWine) : []),
});

/** Newest first; the oldest are dropped. */
export async function saveScannedWines(wines: ScannedWine[]): Promise<void> {
  if (wines.length === 0) return;
  const ids = new Set(wines.map((wine) => wine.id));
  await scannedWinesStore.update((saved) =>
    [...wines, ...saved.filter((wine) => !ids.has(wine.id))].slice(0, MAX_WINES),
  );
}

export async function findScannedWine(
  id: string,
): Promise<ScannedWine | undefined> {
  const wines = await scannedWinesStore.load();
  return wines.find((wine) => wine.id === id);
}
