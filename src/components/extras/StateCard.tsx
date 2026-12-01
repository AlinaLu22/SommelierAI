import { StyleSheet } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card, EmptyText } from "@/components/ui/Card";
import { shadows } from "@/constants/theme";

/** A message in place of content, with "Retry" after an error. */
export function StateCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card style={shadows.soft}>
      <EmptyText>{message}</EmptyText>
      {onRetry ? (
        <AppButton label="Retry" onPress={onRetry} style={styles.button} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
  },
});
