import { ACCOUNT_MENU } from "@/constants/account";
import type { Extra } from "@/constants/extras";
import { SETTINGS } from "@/constants/settings";

/** Everything marked "Soon" that opens the placeholder screen. */
export const SOON_PAGES: Extra[] = [
  ...[...ACCOUNT_MENU, ...SETTINGS.flatMap((section) => section.rows)]
    .filter((row) => row.status === "soon")
    .map(({ id, icon, title }) => ({
      id,
      icon: { name: icon },
      label: title,
      enabled: true,
    })),
  { id: "photo", icon: { name: "camera-outline" }, label: "Profile photo", enabled: true },
  { id: "scans", icon: { name: "scan-outline" }, label: "Scans", enabled: true },
  { id: "add-email", icon: { name: "mail-outline" }, label: "Add email", enabled: true },
  { id: "add-phone", icon: { name: "call-outline" }, label: "Add phone", enabled: true },
];
