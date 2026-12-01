// The only place that imports the icon library. Expo plans to deprecate
// @expo/vector-icons, so a future switch only has to happen here.
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";

export type IconName = ComponentProps<typeof Ionicons>["name"];

/** An icon from either family. Ionicons is the default. */
export type IconSpec =
  | { family?: "ionicons"; name: IconName }
  | {
      family: "material-community";
      name: ComponentProps<typeof MaterialCommunityIcons>["name"];
    };

type Props = IconSpec &
  Omit<ComponentProps<typeof Ionicons>, "name">;

export function Icon(props: Props) {
  if (props.family === "material-community") {
    const { family, ...rest } = props;
    return <MaterialCommunityIcons {...rest} />;
  }
  const { family, ...rest } = props;
  return <Ionicons {...rest} />;
}
