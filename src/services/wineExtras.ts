import { mockWineExtras } from "@/mocks/extrasMock";
import type { WineExtras } from "@/types/favorite";

export async function fetchWineExtras(wineId: string): Promise<WineExtras> {
  // TODO: Request the music and food pairing for `wineId` from the backend.
  console.log("[extras] using mock music and food pairing for", wineId);
  return mockWineExtras;
}
