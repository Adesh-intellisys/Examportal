import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

type Props = {
  onMenuPress: () => void;
};

export default function MobileHeader({ onMenuPress }: Props) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.menuButton}
        onPress={onMenuPress}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>

      <View style={styles.brand}>
        <Text style={styles.brandTitle}>EXAM HUB</Text>
        <Text style={styles.brandSub}>
          BY INTELLISYS COMPUTER
        </Text>
      </View>

      <View style={styles.right}>
        <TouchableOpacity style={styles.notification}>
          <Text style={styles.notificationIcon}>♧</Text>
        </TouchableOpacity>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 68,
    backgroundColor: "#101D42",
    paddingHorizontal: 14,

    flexDirection: "row",
    alignItems: "center",
  },

  menuButton: {
    width: 38,
    height: 38,
    borderRadius: 8,

    backgroundColor: "#6957FF",

    alignItems: "center",
    justifyContent: "center",

    marginRight: 10,
  },

  menuIcon: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  brand: {
    flex: 1,
  },

  brandTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  brandSub: {
    color: "#9B7BFF",
    fontSize: 6,
    marginTop: 2,
  },

  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  notification: {
    width: 34,
    height: 34,

    alignItems: "center",
    justifyContent: "center",
  },

  notificationIcon: {
    color: "#FFFFFF",
    fontSize: 17,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,

    backgroundColor: "#6957FF",

    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});