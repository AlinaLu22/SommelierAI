import { createContext, use, useState, type ReactNode } from "react";

import { requestCode } from "@/services/auth";
import type { ContactMethod } from "@/types/auth";

/** The email or phone being confirmed. */
export type PendingContact = {
  method: ContactMethod;
  value: string;
  /** Only set in development builds. */
  devCode?: string;
  sentAt: number;
};

type SignUp = {
  pending?: PendingContact;
  sendCode: (method: ContactMethod, value: string) => Promise<void>;
};

const SignUpContext = createContext<SignUp | null>(null);

/**
 * Shares the contact between the three steps. It isn't put in the URL, and it
 * is forgotten when the flow closes.
 */
export function SignUpProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingContact>();

  async function sendCode(method: ContactMethod, value: string) {
    const { devCode } = await requestCode(method, value);
    setPending({ method, value, devCode, sentAt: Date.now() });
  }

  return (
    <SignUpContext value={{ pending, sendCode }}>{children}</SignUpContext>
  );
}

export function useSignUp(): SignUp {
  const signUp = use(SignUpContext);
  if (!signUp) throw new Error("useSignUp must be used inside SignUpProvider");
  return signUp;
}
