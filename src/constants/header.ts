import { colors } from "@/constants/theme";

/** Same header look as the Bottle info screen. */
export function screenHeaderOptions(title: string) {
  return {
    title,
    headerStyle: { backgroundColor: colors.card },
    headerTintColor: colors.accent,
  };
}
