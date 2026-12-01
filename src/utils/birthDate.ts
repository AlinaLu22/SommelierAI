import { MINIMUM_AGE } from "@/constants/auth";

export type BirthDateCheck =
  | { status: "incomplete" }
  | { status: "invalid" }
  | { status: "future" }
  | { status: "underage" }
  | { status: "ok"; birthDate: string };

/** Full years completed, counting the exact birthday. */
export function ageOn(birth: Date, today: Date): number {
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() >= birth.getDate());
  return today.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1);
}

export function checkBirthDate(
  day: string,
  month: string,
  year: string,
  today = new Date(),
): BirthDateCheck {
  if (!day || !month || year.length < 4) return { status: "incomplete" };
  if (![day, month, year].every((part) => /^\d+$/.test(part))) {
    return { status: "invalid" };
  }

  const [d, m, y] = [Number(day), Number(month), Number(year)];
  const date = new Date(y, m - 1, d);
  // `Date` rolls 31 Feb over into March, so compare the parts.
  const exists =
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d;
  if (!exists || y < 1900) return { status: "invalid" };
  if (date > today) return { status: "future" };
  if (ageOn(date, today) < MINIMUM_AGE) return { status: "underage" };

  const pad = (value: number) => String(value).padStart(2, "0");
  return { status: "ok", birthDate: `${y}-${pad(m)}-${pad(d)}` };
}

/** Checks a stored 'YYYY-MM-DD' value. */
export function checkStoredBirthDate(birthDate: string): BirthDateCheck {
  const [year = "", month = "", day = ""] = birthDate.split("-");
  return checkBirthDate(day, month, year);
}
