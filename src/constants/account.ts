import type { MenuRow } from "@/types/menu";

/** `"menu"` shows three lines in the header instead of the avatar. */
export const ACCOUNT_BUTTON_STYLE: "avatar" | "menu" = "avatar";

/** The rows of the account menu. */
export const ACCOUNT_MENU: MenuRow[] = [
  { id: "profile", icon: "person-outline", title: "My profile", status: "ready", href: "/pages/Profile" },
  { id: "settings", icon: "settings-outline", title: "Settings", status: "ready", href: "/pages/Settings" },
  { id: "history", icon: "receipt-outline", title: "Purchase history", status: "ready", href: "/PurchaseHistory" },
  { id: "help", icon: "help-circle-outline", title: "Help & support", status: "soon" },
  { id: "logout", icon: "log-out-outline", title: "Log out", status: "ready" },
];
