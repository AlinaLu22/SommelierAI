/** The three states every data section on a screen can be in. */
export type AsyncState<T> =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "loaded"; data: T };
