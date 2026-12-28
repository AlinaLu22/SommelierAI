import { Pressable, StyleSheet, Text, View } from "react-native";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import { BottleThumbnail } from "@/components/purchase/BottleThumbnail";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { Purchase } from "@/types/purchase";
import { formatDate } from "@/utils/formatDate";

type Props = {
  purchase: Purchase;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
};

export function PurchaseRow({
  purchase,
  isFavorite,
  onPress,
  onToggleFavorite,
  onDelete,
}: Props) {
  const { wine } = purchase;
  const dish = purchase.extras?.foodPairing[0];

  return (
    // Swiping left reveals the delete action.
    <Swipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.swipe}
      renderRightActions={(_progress, _translation, swipeable) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${wine.name} from history, swipe action`}
          onPress={() => {
            swipeable.close();
            onDelete();
          }}
          style={styles.swipeAction}
        >
          <Icon name="trash-outline" size={24} color={colors.onFilled} />
          <Text style={styles.swipeLabel}>Remove</Text>
        </Pressable>
      )}
    >
      <View style={styles.card}>
        {/* The icon buttons sit beside the row button, not inside it. */}
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Opens bottle info"
          onPress={onPress}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        >
          <BottleThumbnail uri={wine.imageUrl} width={44} />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={2}>
              {wine.name}
            </Text>
            <Text style={styles.winery} numberOfLines={1}>
              {wine.winery}
            </Text>
            <Text style={styles.date}>{formatDate(purchase.purchasedAt)}</Text>
            {dish ? (
              <Text style={styles.dish} numberOfLines={1}>
                Pairs with: {dish.dish}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <IconButton
          icon={isFavorite ? "heart" : "heart-outline"}
          size={26}
          selected={isFavorite}
          accessibilityLabel={
            isFavorite
              ? `Remove ${wine.name} from Favorites`
              : `Add ${wine.name} to Favorites`
          }
          onPress={onToggleFavorite}
        />
        <IconButton
          icon="trash-outline"
          color={colors.textMuted}
          accessibilityLabel={`Remove ${wine.name} from history`}
          onPress={onDelete}
        />
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  swipe: {
    borderRadius: radius.md,
    ...shadows.soft,
  },
  swipeAction: {
    width: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginLeft: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  swipeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.onFilled,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingRight: spacing.xs,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    paddingRight: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  winery: {
    fontSize: 14,
    color: colors.textMuted,
  },
  date: {
    fontSize: 13,
    color: colors.textMuted,
  },
  dish: {
    fontSize: 13,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.6,
  },
});
