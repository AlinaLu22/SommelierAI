import { router } from "expo-router";

/** Opens the "Coming soon" screen. `id` is one of the placeholder page IDs. */
export function openPlaceholder(id: string) {
  router.push({ pathname: "/pages/ExtraPlaceholder", params: { extra: id } });
}
