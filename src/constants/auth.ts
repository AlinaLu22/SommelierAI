/** Set to `false` to open the tabs without signing in. */
export const REQUIRE_SIGN_IN: boolean = true;

export const CODE_LENGTH = 6;
export const RESEND_DELAY_MS = 60 * 1000;
export const MINIMUM_AGE = 18;

export const DEFAULT_COUNTRY_CODE = "+972";

export const NICKNAME_MAX_LENGTH = 20;
/** 3–20 letters, digits, "_" or ".", starting with a letter. */
export const NICKNAME_PATTERN = /^[A-Za-z][A-Za-z0-9_.]{2,19}$/;
export const RESERVED_NICKNAMES = [
  "admin",
  "support",
  "sommelier",
  "sommelierai",
];
