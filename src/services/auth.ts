/**
 * Mock authentication. This is the only file that reads or writes auth data, so
 * a real provider can replace its function bodies without touching the screens.
 */
import {
  CODE_LENGTH,
  NICKNAME_PATTERN,
  RESERVED_NICKNAMES,
} from "@/constants/auth";
import { clearFavorites } from "@/services/favorites";
import { clearPurchases } from "@/services/purchases";
import { clearTasteProfile } from "@/services/search";
import { createStoredList, createStoredValue } from "@/services/storedValue";
import type {
  CodeResult,
  ContactMethod,
  NewAccount,
  Session,
  UserAccount,
  VerifyResult,
} from "@/types/auth";
import { checkStoredBirthDate } from "@/utils/birthDate";

const CODE_LIFETIME_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const SEND_DELAY_MS = 600;
const VERIFY_DELAY_MS = 300;

function isAccount(value: unknown): value is UserAccount {
  const account = value as Partial<UserAccount> | null;
  return (
    typeof account?.id === "string" &&
    typeof account.nickname === "string" &&
    typeof account.birthDate === "string"
  );
}

function parseSession(data: unknown): Session | null {
  const session = data as Partial<Session> | null;
  return typeof session?.userId === "string" &&
    typeof session.signedInAt === "string"
    ? { userId: session.userId, signedInAt: session.signedInAt }
    : null;
}

/** The local accounts, standing in for the server's database. */
export const accountsStore = createStoredList("auth:accounts:v1", isAccount);

export const sessionStore = createStoredValue<Session | null>({
  key: "auth:session:v1",
  fallback: null,
  parse: parseSession,
});

type PendingCode = {
  code: string;
  expiresAt: number;
  attemptsLeft: number;
};

// A server would keep these. Here they are lost when the app restarts.
const pendingCodes = new Map<string, PendingCode>();
/** Contacts that passed the code check and may create an account. */
const verifiedContacts = new Set<string>();

const contactKey = (method: ContactMethod, value: string) =>
  `${method}:${value}`;

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

async function findByContact(
  method: ContactMethod,
  value: string,
): Promise<UserAccount | undefined> {
  const accounts = await accountsStore.load();
  return accounts.find((account) => account[method] === value);
}

export async function requestCode(
  method: ContactMethod,
  value: string,
): Promise<CodeResult> {
  await delay(SEND_DELAY_MS);
  // TODO: Ask the auth provider to send the code. Math.random() is only
  // acceptable because nothing is protected by this mock.
  const code = String(Math.floor(Math.random() * 10 ** CODE_LENGTH)).padStart(
    CODE_LENGTH,
    "0",
  );
  pendingCodes.set(contactKey(method, value), {
    code,
    expiresAt: Date.now() + CODE_LIFETIME_MS,
    attemptsLeft: MAX_ATTEMPTS,
  });

  if (!__DEV__) return {};
  console.log(`[auth] code for ${value}: ${code}`);
  return { devCode: code };
}

export async function verifyCode(
  method: ContactMethod,
  value: string,
  code: string,
): Promise<VerifyResult> {
  await delay(VERIFY_DELAY_MS);
  const key = contactKey(method, value);
  const pending = pendingCodes.get(key);

  if (!pending) return { status: "expired" };
  if (pending.attemptsLeft <= 0) return { status: "locked" };
  if (Date.now() >= pending.expiresAt) return { status: "expired" };

  if (code !== pending.code) {
    pending.attemptsLeft -= 1;
    return pending.attemptsLeft > 0
      ? { status: "wrong", attemptsLeft: pending.attemptsLeft }
      : { status: "locked" };
  }

  const existingUser = (await findByContact(method, value)) ?? null;
  // A code works once.
  pendingCodes.delete(key);
  verifiedContacts.add(key);
  return { status: "ok", existingUser };
}

async function isNicknameFree(
  nickname: string,
  ownerId?: string,
): Promise<boolean> {
  const wanted = nickname.trim().toLowerCase();
  if (RESERVED_NICKNAMES.includes(wanted)) return false;

  const accounts = await accountsStore.load();
  return !accounts.some(
    (account) =>
      account.id !== ownerId && account.nickname.toLowerCase() === wanted,
  );
}

export function isNicknameAvailable(nickname: string): Promise<boolean> {
  return isNicknameFree(nickname);
}

export async function createAccount({
  method,
  value,
  nickname,
  birthDate,
}: NewAccount): Promise<UserAccount> {
  const key = contactKey(method, value);
  // The screens check these too, but a server must never rely on that.
  if (!verifiedContacts.has(key)) {
    throw new Error("Confirm your email or phone first.");
  }
  if (!NICKNAME_PATTERN.test(nickname)) {
    throw new Error("That nickname isn't allowed.");
  }
  if (checkStoredBirthDate(birthDate).status !== "ok") {
    throw new Error("This date of birth can't be used.");
  }
  if (!(await isNicknameFree(nickname))) {
    throw new Error("This nickname is taken.");
  }

  const account: UserAccount = {
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    nickname,
    birthDate,
    [method]: value,
    emailVerified: method === "email",
    phoneVerified: method === "phone",
    createdAt: new Date().toISOString(),
  };
  await accountsStore.update((accounts) => [...accounts, account]);
  verifiedContacts.delete(key);
  await signIn(account.id);
  return account;
}

export async function getCurrentUser(): Promise<UserAccount | null> {
  const session = await sessionStore.load();
  if (!session) return null;
  const accounts = await accountsStore.load();
  return accounts.find((account) => account.id === session.userId) ?? null;
}

export async function signIn(userId: string): Promise<void> {
  const accounts = await accountsStore.load();
  if (!accounts.some((account) => account.id === userId)) {
    throw new Error("This account doesn't exist.");
  }
  await sessionStore.update(() => ({
    userId,
    signedInAt: new Date().toISOString(),
  }));
}

export async function signOut(): Promise<void> {
  await sessionStore.update(() => null);
}

export async function updateNickname(nickname: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("You're not signed in.");
  if (!NICKNAME_PATTERN.test(nickname)) {
    throw new Error("That nickname isn't allowed.");
  }
  if (!(await isNicknameFree(nickname, user.id))) {
    throw new Error("This nickname is taken.");
  }
  await accountsStore.update((accounts) =>
    accounts.map((account) =>
      account.id === user.id ? { ...account, nickname } : account,
    ),
  );
}

export async function deleteAccount(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  // This data belongs to the phone for now, and goes with the account.
  await Promise.all([clearPurchases(), clearFavorites(), clearTasteProfile()]);
  await accountsStore.update((accounts) =>
    accounts.filter((account) => account.id !== user.id),
  );
  await signOut();
}

/** Re-reads the saved accounts and session. */
export async function reloadAuth(): Promise<void> {
  await Promise.all([accountsStore.reload(), sessionStore.reload()]);
}
