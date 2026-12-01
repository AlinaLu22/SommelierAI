import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { ExtraScreen } from "@/components/extras/ExtraScreen";
import { StateCard } from "@/components/extras/StateCard";
import { BottleThumbnail } from "@/components/purchase/BottleThumbnail";
import { ExtrasSection } from "@/components/purchase/ExtrasSection";
import { Card } from "@/components/ui/Card";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { colors, shadows, spacing } from "@/constants/theme";
import { useWineExtras } from "@/hooks/useWineExtras";

/** The way from a wine to its extras. */
export default function WineExtras() {
  const { wineId = "" } = useLocalSearchParams<{ wineId?: string }>();
  const { data, error, retry } = useWineExtras(wineId);

  return (
    <ExtraScreen title="Wine extras">
      {data ? (
        <>
          <Card style={shadows.soft}>
            <View style={styles.row}>
              <BottleThumbnail uri={data.wine.imageUrl} width={56} />
              <View style={styles.info}>
                <Text style={styles.name} accessibilityRole="header">
                  {data.wine.name}
                </Text>
                <Text style={styles.winery}>{data.wine.winery}</Text>
              </View>
            </View>
          </Card>
          <ExtrasSection wineId={wineId} />
        </>
      ) : error ? (
        <StateCard message="Couldn't load this wine." onRetry={retry} />
      ) : data === null ? (
        <StateCard message="This bottle isn’t in your Favorites or purchase history." />
      ) : (
        <LoadingCard failed={false} failedMessage="" />
      )}
    </ExtraScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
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
    fontSize: 14,
    color: colors.textMuted,
  },
});
