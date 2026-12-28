/**
 * Bottles the user named after a scan. They are kept while the app is open, so
 * the results screen can show them as recognized without scanning again.
 */
import type { ScannedWine } from "@/types/match";

type Listener = () => void;

/** photo -> bottle number -> wine. */
let named: Map<string, Map<number, ScannedWine>> = new Map();
const listeners = new Set<Listener>();

export function nameBottleOnPhoto(
  photoUri: string,
  bottleIndex: number,
  wine: ScannedWine,
): void {
  const next = new Map(named);
  next.set(photoUri, new Map(named.get(photoUri)).set(bottleIndex, wine));
  named = next;
  listeners.forEach((listener) => listener());
}

export const identifiedBottlesStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => named,
};
