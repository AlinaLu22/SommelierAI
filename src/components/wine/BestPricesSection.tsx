import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { colors, radius, spacing } from "@/constants/theme";
import type { AsyncState } from "@/types/asyncState";
import type { ShopPrice } from "@/types/wine";

const MAX_SHOPS = 3;

export function BestPricesSection({
  state,
}: {
  state: AsyncState<ShopPrice[]>;
}) {
  return (
    <Card title="Best prices">
      {state.status === "loading" ? <SkeletonLines lines={5} /> : null}
      {state.status === "empty" ? (
        <EmptyText>No prices found yet</EmptyText>
      ) : null}
      {state.status === "loaded"
        ? [...state.data]
            .sort((a, b) => a.price - b.price)
            .slice(0, MAX_SHOPS)
            .map((shop) => <ShopCard key={shop.id} shop={shop} />)
        : null}
    </Card>
  );
}

function ShopCard({ shop }: { shop: ShopPrice }) {
  return (
    <View style={styles.shop}>
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={2}>
          {shop.shopName}
        </Text>
        <Text style={styles.price}>₪{shop.price.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.location}>
          {shop.distanceKm === null
            ? "Online"
            : `${shop.distanceKm.toFixed(1)} km away`}
        </Text>
        <AppButton
          label="Go to shop"
          variant="secondary"
          // TODO: Open shop.url (expo-web-browser) once the API provides it.
          onPress={() => {}}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shop: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.accent,
  },
  location: {
    flexShrink: 1,
    fontSize: 14,
    color: colors.textMuted,
  },
});
