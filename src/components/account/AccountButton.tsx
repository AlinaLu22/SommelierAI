import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";

import { AccountMenu } from "@/components/account/AccountMenu";
import { Avatar } from "@/components/account/Avatar";
import { Icon } from "@/components/ui/Icon";
import { ACCOUNT_BUTTON_STYLE } from "@/constants/account";
import { colors, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

/** The header button that leads to the account. */
export function AccountButton() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        // Without a user (sign-in turned off) there is no menu to open.
        accessibilityLabel={user ? "Open account menu" : "Sign up"}
        onPress={() => {
          if (user) setIsOpen(true);
          else router.push("/sign-up");
        }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        {!user ? (
          <Icon name="person-circle-outline" size={32} color={colors.accent} />
        ) : ACCOUNT_BUTTON_STYLE === "menu" ? (
          <Icon name="menu-outline" size={28} color={colors.accent} />
        ) : (
          <Avatar nickname={user.nickname} />
        )}
      </Pressable>
      {user ? (
        <AccountMenu
          visible={isOpen}
          user={user}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    marginRight: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
});
