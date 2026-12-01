import { useAuth } from "@/hooks/useAuth";
import { confirmAction, reportSaveError } from "@/utils/dialogs";
import { replaceFlow } from "@/utils/replaceFlow";

/** Log out and delete account, each with its confirmation. */
export function useAccountActions() {
  const { signOut, deleteAccount } = useAuth();

  async function leave(action: () => Promise<void>, failureTitle: string) {
    try {
      await action();
      replaceFlow("/sign-up");
    } catch (error) {
      reportSaveError(failureTitle)(error);
    }
  }

  return {
    confirmLogOut: () =>
      confirmAction({
        title: "Log out of SommelierAI?",
        confirmLabel: "Log out",
        onConfirm: () => leave(signOut, "Couldn't log out"),
      }),
    confirmDeleteAccount: () =>
      confirmAction({
        title: "Delete your account?",
        message:
          "Your account, purchase history, favorites and taste profile will be removed from this phone. This can't be undone.",
        confirmLabel: "Delete",
        onConfirm: () => leave(deleteAccount, "Couldn't delete your account"),
      }),
  };
}
