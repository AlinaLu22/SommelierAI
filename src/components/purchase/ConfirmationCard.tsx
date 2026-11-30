import { StyleSheet, Text, View } from "react-native";

import { BottleThumbnail } from "@/components/purchase/BottleThumbnail";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { KosherBadge } from "@/components/wine/KosherBadge";
import { colors, shadows, spacing } from "@/constants/theme";
import type { Purchase } from "@/types/purchase";
import { formatDate } from "@/utils/formatDate";

export function ConfirmationCard({ purchase }: { purchase: Purchase }) {
  const { wine } = purchase;
  const details = [wine.vintage, wine.color, wine.region]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card style={shadows.soft}>
      <View style={styles.wine}>
        <BottleThumbnail uri={wine.imageUrl} width={72} />
        <View style={styles.info}>
          <Text style={styles.name} accessibilityRole="header">
            {wine.name}
          </Text>
          <Text style={styles.winery}>{wine.winery}</Text>
          <Text style={styles.details}>{details}</Text>
          {wine.kosher ? <KosherBadge isKosher /> : null}
        </View>
      </View>

      <View style={styles.confirmation}>
        <Icon name="checkmark-circle" size={32} color={colors.kosher} />
        <View style={styles.info}>
          <Text style={styles.added}>Added to your purchase history</Text>
          <Text style={styles.details}>
            {formatDate(purchase.purchasedAt)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  wine: {
    flexDirection: "row",
    gap: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  winery: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.accent,
  },
  details: {
    fontSize: 14,
    color: colors.textMuted,
  },
  confirmation: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  added: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
});
