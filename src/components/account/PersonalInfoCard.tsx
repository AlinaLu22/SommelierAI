import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { ListRow } from "@/components/account/ListRow";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { colors, shadows, spacing } from "@/constants/theme";
import type { UserAccount } from "@/types/auth";
import { formatPhone } from "@/utils/contact";
import { formatBirthDate } from "@/utils/formatDate";
import { openPlaceholder } from "@/utils/openPlaceholder";

type Props = {
  user: UserAccount;
  onPressBirthDate: () => void;
};

export function PersonalInfoCard({ user, onPressBirthDate }: Props) {
  return (
    <Card style={[shadows.soft, styles.card]}>
      <ListRow
        title="Nickname"
        value={user.nickname}
        trailing="chevron-forward"
        onPress={() => router.push("/pages/EditNickname")}
      />
      <ContactRow
        title="Email"
        value={user.email}
        isVerified={user.emailVerified}
        placeholderId="add-email"
      />
      <ContactRow
        title="Phone"
        value={user.phone ? formatPhone(user.phone) : undefined}
        isVerified={user.phoneVerified}
        placeholderId="add-phone"
      />
      <ListRow
        title="Date of birth"
        value={formatBirthDate(user.birthDate)}
        trailing="lock-closed-outline"
        onPress={onPressBirthDate}
      />
    </Card>
  );
}

function ContactRow({
  title,
  value,
  isVerified,
  placeholderId,
}: {
  title: "Email" | "Phone";
  value?: string;
  isVerified: boolean;
  placeholderId: string;
}) {
  if (!value) {
    return (
      <ListRow
        title={title}
        value={`Add ${title.toLowerCase()}`}
        soon
        trailing="chevron-forward"
        onPress={() => openPlaceholder(placeholderId)}
      />
    );
  }

  return (
    <ListRow
      title={title}
      value={value}
      detail={
        isVerified ? (
          <View style={styles.verified} accessible accessibilityLabel="Verified">
            <Icon name="checkmark-circle" size={16} color={colors.kosher} />
            <Text style={styles.verifiedLabel}>Verified</Text>
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 0,
    paddingVertical: spacing.sm,
  },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  verifiedLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.kosher,
  },
});
