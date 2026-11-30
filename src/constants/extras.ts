import type { IconName } from "@/components/ui/Icon";

export type Extra = {
  id: string;
  label: string;
  icon: IconName;
  enabled: boolean;
};

// Experimental features. Set `enabled: false` to hide a tile.
const EXTRAS: Extra[] = [
  { id: "music", label: "First sip music", icon: "musical-notes-outline", enabled: true },
  { id: "food", label: "Food pairing", icon: "restaurant-outline", enabled: true },
  { id: "game", label: "Mini game", icon: "game-controller-outline", enabled: true },
];

export const ENABLED_EXTRAS = EXTRAS.filter((extra) => extra.enabled);
