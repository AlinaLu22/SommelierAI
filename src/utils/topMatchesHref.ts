import type { Href } from "expo-router";

export function topMatchesHref(photoUri: string): Href {
  return {
    pathname: "/pages/TopMatches",
    // Encoded because Expo Router decodes params twice.
    params: { photoUri: encodeURIComponent(photoUri) },
  };
}
