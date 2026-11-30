import { Card, EmptyText } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/ui/Skeleton";

/** Shown while saved data is being read, or if reading it failed. */
export function LoadingCard({
  failed,
  failedMessage,
}: {
  failed: boolean;
  failedMessage: string;
}) {
  return (
    <Card>
      {failed ? (
        <EmptyText>{failedMessage}</EmptyText>
      ) : (
        <SkeletonLines lines={4} />
      )}
    </Card>
  );
}
