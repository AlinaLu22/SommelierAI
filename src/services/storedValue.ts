import AsyncStorage from "@react-native-async-storage/async-storage";

export type StoredSnapshot<T> = {
  /** `undefined` until the value has been read from the device. */
  value?: T;
  failed: boolean;
};

export type StoredValue<T> = ReturnType<typeof createStoredValue<T>>;

type Options<T> = {
  key: string;
  /** Used when nothing (or something unreadable) is saved. */
  fallback: T;
  parse: (data: unknown) => T;
  /** Runs once if the key doesn't exist yet, and saves the result. */
  migrate?: () => Promise<T>;
  /**
   * Converts data saved in an older shape, before it is parsed. Returns (or
   * resolves with) `undefined` if nothing has to change; anything else is saved
   * back. If it throws, loading fails and the saved data is left alone.
   */
  upgrade?: (data: unknown) => unknown;
};

/** A value saved on the device under one key, which screens can subscribe to. */
export function createStoredValue<T>({
  key,
  fallback,
  parse,
  migrate,
  upgrade,
}: Options<T>) {
  let snapshot: StoredSnapshot<T> = { failed: false };
  const listeners = new Set<() => void>();
  // Reads and writes run one at a time, so quick taps can't overwrite each other.
  let queue: Promise<unknown> = Promise.resolve();

  function publish(next: StoredSnapshot<T>) {
    snapshot = next;
    listeners.forEach((listener) => listener());
  }

  function enqueue<R>(task: () => Promise<R>): Promise<R> {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
  }

  function unreadable(error: unknown): T {
    console.warn(`Ignoring unreadable data in "${key}"`, error);
    return fallback;
  }

  async function parseRaw(raw: string): Promise<T> {
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return unreadable(error);
    }

    const upgraded = await upgrade?.(data);
    if (upgraded !== undefined) {
      data = upgraded;
      // If saving fails, the upgrade simply runs again next time.
      await AsyncStorage.setItem(key, JSON.stringify(upgraded)).catch(
        (error: unknown) => console.warn(`Couldn't update "${key}"`, error),
      );
    }

    try {
      return parse(data);
    } catch (error) {
      return unreadable(error);
    }
  }

  async function load(): Promise<T> {
    const raw = await AsyncStorage.getItem(key);
    if (raw !== null) return parseRaw(raw);
    if (!migrate) return fallback;

    const migrated = await migrate();
    await AsyncStorage.setItem(key, JSON.stringify(migrated));
    return migrated;
  }

  async function read(): Promise<T> {
    if (snapshot.value !== undefined) return snapshot.value;
    try {
      const value = await load();
      publish({ value, failed: false });
      return value;
    } catch (error) {
      publish({ failed: true });
      throw error;
    }
  }

  return {
    load: () => enqueue(read),
    /** Reads from the device again, ignoring what is cached. */
    reload: () =>
      enqueue(async () => {
        const value = await load();
        publish({ value, failed: false });
        return value;
      }),
    update: (change: (value: T) => T) =>
      enqueue(async () => {
        const value = change(await read());
        await AsyncStorage.setItem(key, JSON.stringify(value));
        publish({ value, failed: false });
        return value;
      }),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
  };
}

/** A stored array. Entries that don't pass `isItem` are dropped. */
export function createStoredList<T>(
  key: string,
  isItem: (data: unknown) => data is T,
  options: Pick<Options<T[]>, "migrate" | "upgrade"> = {},
) {
  return createStoredValue<T[]>({
    key,
    fallback: [],
    parse: (data) => (Array.isArray(data) ? data.filter(isItem) : []),
    ...options,
  });
}
