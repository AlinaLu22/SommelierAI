import { useSyncExternalStore } from "react";

import { identifiedBottlesStore } from "@/services/identifiedBottles";

/** The bottles of this photo that the user named: bottle number -> wine. */
export function useIdentifiedBottles(photoUri: string) {
  const all = useSyncExternalStore(
    identifiedBottlesStore.subscribe,
    identifiedBottlesStore.getSnapshot,
    // The web build renders on a server first, where nothing is named yet.
    identifiedBottlesStore.getSnapshot,
  );
  return all.get(photoUri);
}
