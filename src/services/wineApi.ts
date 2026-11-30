import { mockShelfWines } from "@/mocks/shelfMock";
import { mockReviews, mockShopPrices, mockWine } from "@/mocks/wineMock";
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

/** Mock only: unknown IDs and photos get the default wine. */
function findMockWine(wineId: string): Wine {
  return mockShelfWines.find((wine) => wine.id === wineId) ?? mockWine;
}

export function fetchWine(wineIdOrImageUri: string): Promise<Wine | null> {
  // TODO: Look up by ID, or upload the image to the recognition endpoint.
  // The response should set `imageUri` to the bottle picture's internet URL.
  return mockRequest<Wine | null>(
    wineIdOrImageUri,
    findMockWine(wineIdOrImageUri),
    null,
  );
}

export function fetchWineDescription(
  wineIdOrImageUri: string,
): Promise<string | null> {
  // TODO: Call the description endpoint.
  return mockRequest<string | null>(
    wineIdOrImageUri,
    findMockWine(wineIdOrImageUri).description,
    null,
  );
}

export function fetchShopPrices(
  wineIdOrImageUri: string,
): Promise<ShopPrice[]> {
  // TODO: Call the price comparison endpoint (will likely need the user's location).
  return mockRequest(wineIdOrImageUri, mockShopPrices, []);
}

export function fetchReviews(wineIdOrImageUri: string): Promise<Review[]> {
  // TODO: Call the reviews endpoint (add pagination for "See all reviews").
  return mockRequest(wineIdOrImageUri, mockReviews, []);
}
