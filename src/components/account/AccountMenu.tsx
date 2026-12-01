import { router } from "expo-router";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/account/Avatar";
import { ListRow } from "@/components/account/ListRow";
import { ACCOUNT_MENU } from "@/constants/account";
import { colors, radius, spacing } from "@/constants/theme";
import { useAccountActions } from "@/hooks/useAccountActions";
import type { UserAccount } from "@/types/auth";
import type { MenuRow } from "@/types/menu";
import { formatPhone } from "@/utils/contact";
import { openPlaceholder } from "@/utils/openPlaceholder";

type Props = {
  visible: boolean;
  user: UserAccount;
  onClose: () => void;
};

/** The bottom sheet opened from the header button. */
export function AccountMenu({ visible, user, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { confirmLogOut } = useAccountActions();
  const contact = user.email ?? (user.phone ? formatPhone(user.phone) : "");

  function select(row: MenuRow) {
    // Closed first, so the sheet isn't left over the next screen.
    onClose();
    if (row.id === "logout") confirmLogOut();
    else if (row.status === "soon") openPlaceholder(row.id);
    else if (row.href) router.navigate(row.href);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      // The Android back button.
      onRequestClose={onClose}
    >
      <View style={styles.screen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close account menu"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View
          style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Avatar nickname={user.nickname} size={48} />
            <View style={styles.identity}>
              <Text style={styles.nickname} numberOfLines={1}>
                {user.nickname}
              </Text>
              <Text style={styles.contact} numberOfLines={1}>
                {contact}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          {ACCOUNT_MENU.filter((row) => row.status !== "hidden").map((row) => {
            const isLogOut = row.id === "logout";
            return (
              <View key={row.id}>
                {isLogOut ? <View style={styles.divider} /> : null}
                <ListRow
                  icon={row.icon}
                  title={row.title}
                  soon={row.status === "soon"}
                  trailing={isLogOut ? undefined : "chevron-forward"}
                  color={isLogOut ? colors.accent : undefined}
                  onPress={() => select(row)}
                />
              </View>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.card,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    marginBottom: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  nickname: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  contact: {
    fontSize: 14,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    marginVertical: spacing.sm,
    backgroundColor: colors.border,
  },
});
