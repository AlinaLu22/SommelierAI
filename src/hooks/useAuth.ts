import { useStoredValue } from "@/hooks/useStoredValue";
import {
  accountsStore,
  deleteAccount,
  reloadAuth,
  sessionStore,
  signOut,
  updateNickname,
} from "@/services/auth";

export function useAuth() {
  const accounts = useStoredValue(accountsStore);
  const session = useStoredValue(sessionStore);

  const isLoading =
    !accounts.failed &&
    !session.failed &&
    (accounts.value === undefined || session.value === undefined);
  const userId = session.value?.userId;
  const user =
    accounts.value?.find((account) => account.id === userId) ?? null;

  return {
    user,
    isLoading,
    signOut,
    updateNickname,
    deleteAccount,
    refresh: reloadAuth,
  };
}
