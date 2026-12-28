/** Talks to the Python recognition service in `backend/`. */
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";
import { Platform } from "react-native";

import { API_URLS, PROBE_TIMEOUT_MS, SCAN_TIMEOUT_MS } from "@/constants/api";
import type {
  ScannedBottle,
  ScannedWine,
  ShelfPhoto,
  ShelfScan,
} from "@/types/match";
import type { WineSweetness, WineType } from "@/types/wine";

/** The shape of the service's answer; see `backend/app/schemas.py`. */
type ApiWine = {
  id: string;
  name: string;
  producer: string;
  vintage: number | null;
  database_vintage: number | null;
  type: WineType | null;
  sweetness: WineSweetness;
  country: string | null;
  region: string | null;
  description: string;
  description_kind: "review" | "facts";
  critic_points: number | null;
  is_kosher: boolean | null;
  source: string;
};

type ApiResponse = {
  skipped_bottles: number;
  warnings: string[];
  bottles: {
    index: number;
    bbox: ScannedBottle["bbox"];
    status: ScannedBottle["status"];
    confidence: number;
    label_text: string;
    wine: ApiWine | null;
    unrecognized_id: number | null;
  }[];
};

export class ScanError extends Error {}

function toWine(wine: ApiWine): ScannedWine {
  const otherYear =
    wine.database_vintage && wine.database_vintage !== wine.vintage;
  const description = [
    wine.description,
    otherYear
      ? `The description is of the ${wine.database_vintage} vintage; we read ${wine.vintage} on your bottle.`
      : "",
    wine.critic_points ? `Critic score: ${wine.critic_points}/100.` : "",
    `Source: ${wine.source}.`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    id: wine.id,
    name: wine.name,
    winery: wine.producer,
    year: wine.vintage ?? undefined,
    type: wine.type ?? undefined,
    sweetness: wine.sweetness,
    region: [wine.region, wine.country].filter(Boolean).join(", "),
    isKosher: wine.is_kosher,
    // The databases have no user ratings.
    rating: 0,
    ratingCount: 0,
    description,
    criticPoints: wine.critic_points ?? undefined,
    source: wine.source,
  };
}

async function photoForm(photo: ShelfPhoto): Promise<FormData> {
  const form = new FormData();
  if (Platform.OS === "web") {
    const blob = await (await globalThis.fetch(photo.uri)).blob();
    form.append("photo", blob, "shelf.jpg");
  } else {
    form.append("photo", new File(photo.uri));
  }
  return form;
}

/** `fetch` that gives up after `timeoutMs`. */
async function fetchWithin(
  timeoutMs: number,
  url: string,
  init: Parameters<typeof fetch>[1] = {},
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

/** The first address that answers, found before the photo is sent. */
async function findServer(): Promise<string> {
  for (const url of API_URLS) {
    try {
      if ((await fetchWithin(PROBE_TIMEOUT_MS, `${url}/health`)).ok) return url;
    } catch (error) {
      console.log("No recognition server at", url, error);
    }
  }
  throw new ScanError(
    `Couldn't reach the recognition server at ${API_URLS.join(" or ")}. Check that it is running.`,
  );
}

export async function recogniseShelf(
  photo: ShelfPhoto,
): Promise<Pick<ShelfScan, "bottles" | "skippedBottles" | "warnings">> {
  const server = await findServer();
  const body = await photoForm(photo);

  const response = await fetchWithin(SCAN_TIMEOUT_MS, `${server}/scan`, {
    method: "POST",
    body,
  }).catch((error: unknown) => {
    console.warn("Sending the photo failed", server, error);
    throw new ScanError("The photo couldn't be sent, or the server took too long.");
  });
  if (!response.ok) {
    throw new ScanError(`The server couldn't process the photo (${response.status}).`);
  }

  const result = (await response.json()) as ApiResponse;
  const bottles = result.bottles.map((bottle) => ({
    index: bottle.index,
    bbox: bottle.bbox,
    status: bottle.status,
    confidence: bottle.confidence,
    labelText: bottle.label_text,
    wine: bottle.wine ? toWine(bottle.wine) : undefined,
    unrecognizedId: bottle.unrecognized_id ?? undefined,
  }));
  return {
    bottles,
    skippedBottles: result.skipped_bottles,
    warnings: result.warnings ?? [],
  };
}

/** What you can tell us about a bottle that was not recognized. */
export type OwnWineFields = {
  name: string;
  producer: string;
  vintage?: number;
  type?: WineType;
  sweetness?: WineSweetness;
};

/**
 * Names a bottle that was not recognized. The service keeps it in your own wine
 * database, so the same bottle is recognized next time.
 */
export async function nameBottle(
  unrecognizedId: number,
  fields: OwnWineFields,
): Promise<ScannedWine> {
  const server = await findServer();
  const response = await fetchWithin(
    PROBE_TIMEOUT_MS * 4,
    `${server}/unrecognized/${unrecognizedId}/identify`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    },
  ).catch((error: unknown) => {
    console.warn("Sending the wine failed", server, error);
    throw new ScanError("The wine couldn't be sent to the server.");
  });
  if (!response.ok) {
    throw new ScanError(
      response.status === 404
        ? "This bottle was already named or removed on the server."
        : `The server couldn't save the wine (${response.status}).`,
    );
  }
  return toWine((await response.json()) as ApiWine);
}
