/** Data that is being fetched and can be asked for again. */
export type Loadable<T> = {
  /** `undefined` until it arrives; `null` if there is no such thing. */
  data?: T | null;
  isLoading: boolean;
  error?: Error;
  retry: () => void;
};
