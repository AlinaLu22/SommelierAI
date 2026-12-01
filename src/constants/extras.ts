import type { IconSpec } from "@/components/ui/Icon";

export type Extra = {
  id: string;
  label: string;
  icon: IconSpec;
  enabled: boolean;
  /** The page for this wine. Without it the tile is "Soon". */
  page?: "/pages/Cocktail" | "/pages/FoodPairing";
};

// Experimental features. Set `enabled: false` to hide a tile.
const EXTRAS: Extra[] = [
  { id: "cocktail", label: "Cocktail", icon: { family: "material-community", name: "glass-cocktail" }, enabled: true, page: "/pages/Cocktail" },
  { id: "food", label: "Food pairing", icon: { name: "restaurant-outline" }, enabled: true, page: "/pages/FoodPairing" },
  { id: "game", label: "Mini game", icon: { name: "game-controller-outline" }, enabled: true },
];

export const ENABLED_EXTRAS = EXTRAS.filter((extra) => extra.enabled);

// These use the same "Coming soon" screen until the texts are written.
export const LEGAL_PAGES: Extra[] = [
  { id: "terms", label: "Terms of Use", icon: { name: "document-text-outline" }, enabled: true },
  { id: "privacy", label: "Privacy Policy", icon: { name: "shield-checkmark-outline" }, enabled: true },
];
