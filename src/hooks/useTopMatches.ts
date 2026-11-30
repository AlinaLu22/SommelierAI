import { useAsyncData } from "@/hooks/useAsyncData";
import { findTopMatches } from "@/services/matching";
import type { WineMatch } from "@/types/match";

function findByUri(uri: string): Promise<WineMatch[]> {
  return uri ? findTopMatches({ uri }) : Promise.resolve([]);
}

/**
 * Analyses the photo once for as long as the screen stays open. "Empty" covers
 * both nothing recognised and a failed analysis.
 */
export function useTopMatches(photoUri: string) {
  return useAsyncData(findByUri, photoUri);
}
