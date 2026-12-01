import type { Href } from "expo-router";

import type { IconName } from "@/components/ui/Icon";

export type RowStatus = "ready" | "soon" | "hidden";

export type MenuRow = {
  id: string;
  icon: IconName;
  title: string;
  status: RowStatus;
  /** Where a "ready" row leads. Rows without it run an action. */
  href?: Href;
};
