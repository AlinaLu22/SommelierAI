import { mockShelfWines } from "@/mocks/shelfMock";
import { mockReviews, mockShopPrices, mockWine } from "@/mocks/wineMock";
import { findScannedWine } from "@/services/scannedWines";
import type { Review, ShopPrice, Wine } from "@/types/wine";

// TODO: Replace every function body in this file with a real API call.
// Keep the signatures and the screen will keep working. Resolve with `null` or
// `[]` when there is no data; the UI shows its empty state for those.

const MOCK_DELAY_MS = 1000;

/** Used when the screen is opened without a wine ID or a photo. */
export const DEFAULT_WINE_ID = mockWine.id;

/** Mock only: open the screen with this wine ID to preview the empty states. */
const EMPTY_WINE_ID = "empty";

function mockRequest<T>(
  wineIdOrImageUri: string,
  data: T,
  emptyData: T,
): Promise<T> {
  const result = wineIdOrImageUri === EMPTY_WINE_ID ? emptyData : data;
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), MOCK_DELAY_MS);
  });
}

function findMockWine(wineId: string): Wine | undefined {
  if (wineId === mockWine.id) return mockWine;
  return mockShelfWines.find((wine) => wine.id === wineId);
}

/** A scanned wine, or one of the sample wines used by the developer menu. */
export async function fetchWine(wineId: string): Promise<Wine | null> {
  const scanned = await findScannedWine(wineId);
  if (scanned) return scanned;
  return mockRequest<Wine | null>(wineId, findMockWine(wineId) ?? null, null);
}

export async function fetchWineDescription(
  wineId: string,
): Promise<string | null> {
  return (await fetchWine(wineId))?.description ?? null;
}

// Prices and reviews only exist for the sample wines: showing made-up ones for a
// real bottle would mislead.

export function fetchShopPrices(wineId: string): Promise<ShopPrice[]> {
  // TODO: Call the price comparison endpoint (will likely need the user's location).
  return mockRequest(wineId, findMockWine(wineId) ? mockShopPrices : [], []);
}

export function fetchReviews(wineId: string): Promise<Review[]> {
  // TODO: Call the reviews endpoint (add pagination for "See all reviews").
  return mockRequest(wineId, findMockWine(wineId) ? mockReviews : [], []);
}
