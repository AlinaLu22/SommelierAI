import { useEffect, useSyncExternalStore } from "react";

import type { StoredValue } from "@/services/storedValue";

/** Loads a stored value and re-renders whenever it changes. */
export function useStoredValue<T>(store: StoredValue<T>) {
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );

  useEffect(() => {
    store.load().catch((error: unknown) => {
      console.warn("Failed to read saved data", error);
    });
  }, [store]);

  return snapshot;
}
