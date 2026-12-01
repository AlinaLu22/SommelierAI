import { useEffect, useState } from "react";

import { NICKNAME_PATTERN } from "@/constants/auth";
import { isNicknameAvailable } from "@/services/auth";

const TYPING_PAUSE_MS = 400;

export type NicknameStatus = "invalid" | "checking" | "available" | "taken";

/**
 * Checks the nickname once typing has paused. Pass `ownNickname` when renaming,
 * so that your current name, in any letter case, counts as available.
 */
export function useNicknameAvailability(
  nickname: string,
  ownNickname?: string,
): NicknameStatus {
  const [result, setResult] = useState<{
    nickname: string;
    available: boolean;
  }>();
  const isValid = NICKNAME_PATTERN.test(nickname);
  const isOwn = nickname.toLowerCase() === ownNickname?.toLowerCase();

  useEffect(() => {
    if (!isValid || isOwn) return;
    let isStale = false;
    const timer = setTimeout(() => {
      isNicknameAvailable(nickname).then(
        (available) => {
          if (!isStale) setResult({ nickname, available });
        },
        (error: unknown) => {
          // Stays "checking"; editing the nickname tries again.
          console.warn("Couldn't check the nickname", error);
        },
      );
    }, TYPING_PAUSE_MS);

    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [nickname, isValid, isOwn]);

  if (!isValid) return "invalid";
  if (isOwn) return "available";
  if (result?.nickname !== nickname) return "checking";
  return result.available ? "available" : "taken";
}
