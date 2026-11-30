import { EmptyState } from "@/components/ui/EmptyState";

export function NoPurchases() {
  return (
    <EmptyState
      icon="wine-outline"
      message="No bottles yet. Scan a shelf to find your first one."
    />
  );
}
