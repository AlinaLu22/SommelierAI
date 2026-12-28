import { StyleSheet, Text, View } from "react-native";

import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { KosherBadge } from "@/components/wine/KosherBadge";
import { colors, spacing } from "@/constants/theme";
import { WINE_TYPE_LABELS } from "@/constants/wineTypes";
import type { AsyncState } from "@/types/asyncState";
import type { Wine } from "@/types/wine";

export function WineHeader({ state }: { state: AsyncState<Wine> }) {
  return (
    <Card>
      {state.status === "loading" ? <SkeletonLines lines={4} /> : null}
      {state.status === "empty" ? (
        <EmptyText>We couldn’t identify this wine.</EmptyText>
      ) : null}
      {state.status === "loaded" ? <HeaderContent wine={state.data} /> : null}
    </Card>
  );
}

function HeaderContent({ wine }: { wine: Wine }) {
  return (
    <View style={styles.content}>
      <Text style={styles.name} accessibilityRole="header">
        {wine.name}
      </Text>
      <Text style={styles.winery}>{wine.winery}</Text>
      <Text style={styles.details}>
        {[wine.year, wine.type && WINE_TYPE_LABELS[wine.type], wine.region]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      <KosherBadge isKosher={wine.isKosher} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  winery: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.accent,
  },
  details: {
    fontSize: 15,
    color: colors.textMuted,
  },
});
