import { Pressable, StyleSheet, Text, View } from "react-native";

import { BottleThumbnail } from "@/components/purchase/BottleThumbnail";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { colors, radius, shadows, spacing } from "@/constants/theme";
import type { Favorite } from "@/types/favorite";

type Props = {
  favorite: Favorite;
  onPress: () => void;
  onRemove: () => void;
};

export function FavoriteRow({ favorite, onPress, onRemove }: Props) {
  const { wine } = favorite;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens the cocktail and food pairing"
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
          <View style={styles.extras}>
            {favorite.cocktail ? (
              <Icon
                family="material-community"
                name="glass-cocktail"
                size={16}
                color={colors.textMuted}
                accessibilityLabel="Cocktail saved"
              />
            ) : null}
            <Icon
              name="restaurant-outline"
              size={16}
              color={colors.textMuted}
              accessibilityLabel="Food pairing saved"
            />
          </View>
        </View>
      </Pressable>
      <IconButton
        icon="heart"
        size={26}
        selected
        accessibilityLabel={`Remove ${wine.name} from Favorites`}
        onPress={onRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingRight: spacing.sm,
    ...shadows.soft,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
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
  extras: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.6,
  },
});
