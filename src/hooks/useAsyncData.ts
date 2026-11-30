import { useEffect, useState } from "react";

import type { AsyncState } from "@/types/asyncState";

function toState<T>(data: T | null): AsyncState<T> {
  const isEmpty =
    data === null || data === "" || (Array.isArray(data) && data.length === 0);
  return isEmpty ? { status: "empty" } : { status: "loaded", data };
}

/**
 * Runs `fetcher(key)` and reports it as loading / empty / loaded.
 * `fetcher` must be a stable function (e.g. one exported from a service file).
 */
export function useAsyncData<T>(
  fetcher: (key: string) => Promise<T | null>,
  key: string,
): AsyncState<T> {
  const [result, setResult] = useState<{ key: string; state: AsyncState<T> }>();

  useEffect(() => {
    let isStale = false;

    fetcher(key).then(
      (data) => {
        if (!isStale) setResult({ key, state: toState(data) });
      },
      (error: unknown) => {
        // TODO: Add a separate "error" state with a retry button.
        console.warn("Failed to load data", error);
        if (!isStale) setResult({ key, state: { status: "empty" } });
      },
    );

    return () => {
      isStale = true;
    };
  }, [fetcher, key]);

  // A result for an older key means the new one is still loading.
  return result?.key === key ? result.state : { status: "loading" };
}
