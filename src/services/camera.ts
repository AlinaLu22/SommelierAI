import type { ShelfPhoto } from "@/types/match";

const MOCK_SHELF_URI = "mock:shelf";

export async function captureShelfPhoto(): Promise<ShelfPhoto> {
  // TODO: Take a real photo (needs a camera library) and return its file URI.
  return { uri: MOCK_SHELF_URI };
}

/** What to give an image component to show a shelf photo. */
export function shelfPhotoSource(uri: string) {
  return uri === MOCK_SHELF_URI
    ? require("@/assets/images/mock-shelf.png")
    : { uri };
}
