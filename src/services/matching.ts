import { mockShelfWines } from "@/mocks/shelfMock";
import type { ShelfPhoto, WineMatch } from "@/types/match";

const MAX_MATCHES = 3;
const MOCK_DELAY_MS = 1500;

/** Finds the bottles in a shelf photo and scores them. */
function recogniseBottles(photo: ShelfPhoto): Promise<WineMatch[]> {
  // TODO: Replace with the real recognition and matching model. Resolve with
  // `[]` if no bottle is recognised, and reject if the request fails.
  console.log("[matching] using mock bottles for", photo.uri);
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockShelfWines), MOCK_DELAY_MS);
  });
}

/** The best-matching wines on the shelf, best first. */
export async function findTopMatches(photo: ShelfPhoto): Promise<WineMatch[]> {
  const bottles = await recogniseBottles(photo);
  return [...bottles]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, MAX_MATCHES);
}
