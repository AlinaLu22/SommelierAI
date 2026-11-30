import { router } from "expo-router";

import type { SearchRequest } from "@/types/search";

/** Opens the Scan tab with a search request. */
export function openScan(request: SearchRequest) {
  router.navigate({
    pathname: "/PhotoPage",
    // Encoded because Expo Router decodes params twice.
    params: { search: encodeURIComponent(JSON.stringify(request)) },
  });
}

export function parseSearchRequest(
  param: string | undefined,
): SearchRequest | undefined {
  if (!param) return undefined;
  try {
    const request = JSON.parse(param) as Partial<SearchRequest> | null;
    if (
      (request?.source === "profile" || request?.source === "oneOff") &&
      typeof request.text === "string" &&
      typeof request.useProfile === "boolean"
    ) {
      return {
        source: request.source,
        text: request.text,
        useProfile: request.useProfile,
      };
    }
  } catch (error) {
    console.warn("Ignoring an unreadable search request", error);
  }
  return undefined;
}
