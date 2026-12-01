import { router, type Href } from "expo-router";

/**
 * Leaves the current stack for good, so Back can't return to any screen in it.
 * Used when signing in or out.
 */
export function replaceFlow(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}
