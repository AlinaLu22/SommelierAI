import { useEffect, useState } from "react";

import type { Loadable } from "@/types/loadable";

/**
 * Runs `load(key)` while `key` is set, with `retry` after a failure. `load` must
 * be a stable function (e.g. one exported from a service file).
 */
export function useLoader<T>(
  key: string | undefined,
  load: (key: string) => Promise<T | null>,
): Loadable<T> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    attempt: number;
    data?: T | null;
    error?: Error;
  }>();

  useEffect(() => {
    if (key === undefined) return;
    let isStale = false;
    load(key).then(
      (data) => {
        if (!isStale) setResult({ key, attempt, data });
      },
      (cause: unknown) => {
        console.warn("Failed to load data", cause);
        const error = cause instanceof Error ? cause : new Error(String(cause));
        if (!isStale) setResult({ key, attempt, error });
      },
    );
    return () => {
      isStale = true;
    };
  }, [key, attempt, load]);

  // A result for an older key or attempt means the new one is still loading.
  const current =
    result?.key === key && result?.attempt === attempt ? result : undefined;

  return {
    data: current?.data,
    error: current?.error,
    isLoading: key !== undefined && !current,
    retry: () => setAttempt((count) => count + 1),
  };
}
