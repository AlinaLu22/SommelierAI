import { recogniseShelf } from "@/services/recognitionApi";
import { saveScannedWines } from "@/services/scannedWines";
import type { ScannedBottle, ShelfScan, ShelfWine } from "@/types/match";

/** One entry per different wine: recognized ones first, then by confidence. */
export function groupWines(bottles: ScannedBottle[]): ShelfWine[] {
  const found = new Map<string, ShelfWine>();
  for (const { wine, status, confidence, index } of bottles) {
    if (!wine || status === "not_recognized") continue;
    const entry = found.get(wine.id);
    if (!entry) {
      found.set(wine.id, { wine, status, confidence, bottleNumbers: [index] });
      continue;
    }
    entry.bottleNumbers.push(index);
    if (confidence > entry.confidence) {
      Object.assign(entry, { wine, status, confidence });
    }
  }
  return [...found.values()].sort(
    (a, b) =>
      Number(b.status === "recognized") - Number(a.status === "recognized") ||
      b.confidence - a.confidence,
  );
}

/** Finds every bottle on the photo and what is known about it. */
export async function scanShelf(uri: string): Promise<ShelfScan> {
  const { bottles, skippedBottles, warnings } = await recogniseShelf({ uri });
  const wines = groupWines(bottles);
  await saveScannedWines(wines.map((entry) => entry.wine)).catch(
    (error: unknown) => console.warn("Couldn't keep the scanned wines", error),
  );
  return { bottles, skippedBottles, warnings, wines };
}
