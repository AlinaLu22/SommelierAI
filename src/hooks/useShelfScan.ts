import { useLoader } from "@/hooks/useLoader";
import { scanShelf } from "@/services/matching";

/** Analyses the photo once for as long as the screen stays open. */
export function useShelfScan(photoUri: string) {
  return useLoader(photoUri || undefined, scanShelf);
}
