// The only place that imports the icon library. Expo plans to deprecate
// @expo/vector-icons, so a future switch only has to happen here.
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export const Icon = Ionicons;
