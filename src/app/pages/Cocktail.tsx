import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text } from "react-native";

import { CocktailCard } from "@/components/extras/CocktailCard";
import { ExtraScreen } from "@/components/extras/ExtraScreen";
import { StateCard } from "@/components/extras/StateCard";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { colors } from "@/constants/theme";
import { useWineExtras } from "@/hooks/useWineExtras";

export default function Cocktail() {
  const { wineId = "" } = useLocalSearchParams<{ wineId?: string }>();
  const { data, error, retry } = useWineExtras(wineId);

  return (
    <ExtraScreen title={data?.cocktail?.name ?? "Cocktail"}>
      {data ? (
        <>
          <Text style={styles.wine}>With your {data.wine.name}</Text>
          {data.cocktail ? (
            <CocktailCard cocktail={data.cocktail} />
          ) : (
            <StateCard message="No cocktail idea for this wine yet." />
          )}
        </>
      ) : error ? (
        <StateCard message="Couldn't load the cocktail." onRetry={retry} />
      ) : data === null ? (
        <StateCard message="This bottle isn’t in your Favorites or purchase history." />
      ) : (
        <LoadingCard failed={false} failedMessage="" />
      )}
    </ExtraScreen>
  );
}

const styles = StyleSheet.create({
  wine: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
