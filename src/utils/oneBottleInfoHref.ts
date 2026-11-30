import type { Href } from "expo-router";

/**
 * Builds a link to the bottle screen.
 *
 * Always use this to pass a photo. Expo Router decodes params twice, which
 * corrupts file URIs containing "%" sequences unless they are encoded first.
 */
export function oneBottleInfoHref({
  wineId,
  photoUri,
}: { wineId?: string; photoUri?: string } = {}): Href {
  return {
    pathname: "/pages/OneBottleInfo",
    params: {
      wineId,
      photoUri: photoUri ? encodeURIComponent(photoUri) : undefined,
    },
  };
}
