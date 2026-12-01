export type ContactMethod = "email" | "phone";

export type UserAccount = {
  id: string;
  nickname: string;
  /** 'YYYY-MM-DD' */
  birthDate: string;
  /** Trimmed, lowercase. */
  email?: string;
  /** E.164, e.g. '+972501234567'. */
  phone?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  /** ISO date. */
  createdAt: string;
};

export type Session = { userId: string; signedInAt: string };

export type CodeResult = {
  /** Only set in development builds. */
  devCode?: string;
};

export type VerifyResult =
  | { status: "ok"; existingUser: UserAccount | null }
  | { status: "wrong"; attemptsLeft: number }
  | { status: "expired" }
  | { status: "locked" };

export type NewAccount = {
  method: ContactMethod;
  value: string;
  nickname: string;
  birthDate: string;
};
