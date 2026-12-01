import type { ContactMethod } from "@/types/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns the trimmed, lowercase address, or `null` if it isn't valid. */
export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  return EMAIL_PATTERN.test(email) ? email : null;
}

/** Returns the number in E.164 form, or `null` if it isn't valid. */
export function normalizePhone(
  countryCode: string,
  input: string,
): string | null {
  const code = `+${countryCode.trim().replace(/^\+/, "")}`;
  if (!/^\+[1-9]\d{0,2}$/.test(code)) return null;

  let number = input.replace(/[\s\-().]/g, "");
  // Autofill may supply the whole international number.
  if (number.startsWith(code)) number = number.slice(code.length);
  if (!/^\d+$/.test(number)) return null;

  if (code === "+972") {
    // Israeli mobile: 5X followed by 7 digits, with or without the leading 0.
    const mobile = number.replace(/^0/, "");
    return /^5\d{8}$/.test(mobile) ? `${code}${mobile}` : null;
  }
  return /^\d{6,14}$/.test(number) ? `${code}${number}` : null;
}

/** "+972 50-123-4567" for Israeli mobiles; other numbers are unchanged. */
export function formatPhone(phone: string): string {
  const israeli = /^\+972(\d{2})(\d{3})(\d{4})$/.exec(phone);
  return israeli ? `+972 ${israeli[1]}-${israeli[2]}-${israeli[3]}` : phone;
}

/** Hides most of the contact: "m***@gmail.com" or "+972 50-***-4567". */
export function maskContact(method: ContactMethod, value: string): string {
  if (method === "email") {
    const at = value.indexOf("@");
    return `${value.charAt(0)}***${value.slice(at)}`;
  }
  if (value.startsWith("+972")) {
    return `+972 ${value.slice(4, 6)}-***-${value.slice(-4)}`;
  }
  return `${value.slice(0, 3)} ***-${value.slice(-4)}`;
}
