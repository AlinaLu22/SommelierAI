import Constants from "expo-constants";

import type { MenuRow } from "@/types/menu";

export type SettingsRow = MenuRow & {
  value?: string;
  /** Shown in red. */
  destructive?: boolean;
};

export type SettingsSection = {
  title: "Preferences" | "About" | "Account";
  rows: SettingsRow[];
};

export const SETTINGS: SettingsSection[] = [
  {
    title: "Preferences",
    rows: [
      { id: "mode", icon: "earth-outline", title: "Default mode", value: "Israel / Abroad", status: "soon" },
      { id: "allergens", icon: "alert-circle-outline", title: "Allergen filters", status: "soon" },
      { id: "notifications", icon: "notifications-outline", title: "Notifications", status: "soon" },
      { id: "language", icon: "language-outline", title: "Language", value: "English", status: "soon" },
    ],
  },
  {
    title: "About",
    rows: [
      { id: "terms", icon: "document-text-outline", title: "Terms of Use", status: "soon" },
      { id: "privacy", icon: "shield-checkmark-outline", title: "Privacy Policy", status: "soon" },
      { id: "version", icon: "information-circle-outline", title: "Version", value: Constants.expoConfig?.version ?? "Unknown", status: "ready" },
    ],
  },
  {
    title: "Account",
    rows: [
      { id: "logout", icon: "log-out-outline", title: "Log out", status: "ready" },
      { id: "delete", icon: "trash-outline", title: "Delete account", status: "ready", destructive: true },
    ],
  },
];
