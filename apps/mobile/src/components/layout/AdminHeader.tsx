import { useRef, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

const DRAWER_W = 260;

const ITEMS = [
  { route: "ManageExams", key: "exams", label: "Exams", icon: "document-text-outline" },
  { route: "Subscriptions", key: "subscriptions", label: "Subscription", icon: "card-outline" },
] as const;

interface Props {
  active: "exams" | "subscriptions";
  navigation: any;
}

export default function AdminHeader({ active, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(false);
  const slide = useRef(new Animated.Value(0)).current; // 0 = closed, 1 = open

  const open = () => {
    setMounted(true);
    Animated.timing(slide, { toValue: 1, duration: 240, useNativeDriver: true }).start();
  };

  const close = (after?: () => void) => {
    Animated.timing(slide, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setMounted(false);
      after?.();
    });
  };

  const go = (item: (typeof ITEMS)[number]) =>
    close(() => {
      if (item.key !== active) navigation.replace(item.route);
    });

  return (
    <>
      <View style={[styles.bar, { paddingTop: insets.top, height: 56 + insets.top }]}>
        <View style={styles.left}>
          <Pressable onPress={open} hitSlop={10} style={({ pressed }) => pressed && { opacity: 0.6 }}>
            <Ionicons name="menu" size={26} color={colors.text} />
          </Pressable>
          <Text style={styles.brand}>EXAM HUB</Text>
        </View>
        <View style={styles.right}>
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
          <View style={styles.user}>
            <Ionicons name="person-circle-outline" size={28} color={colors.text} />
            <Text style={styles.userName}>Supriya</Text>
            <Ionicons name="chevron-down" size={16} color={colors.text} />
          </View>
        </View>
      </View>

      <Modal visible={mounted} transparent animationType="none" statusBarTranslucent onRequestClose={() => close()}>
        <View style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.bgPrimary, opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) },
            ]}
          >
            <Pressable style={{ flex: 1 }} onPress={() => close()} />
          </Animated.View>

          <Animated.View
            style={[
              styles.drawer,
              {
                paddingTop: insets.top + 16,
                transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-DRAWER_W, 0] }) }],
              },
            ]}
          >
            <View style={styles.drawerHead}>
              <Text style={styles.drawerTitle}>Menu</Text>
              <Pressable onPress={() => close()} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            {ITEMS.map((item) => {
              const isActive = item.key === active;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => go(item)}
                  style={({ pressed }) => [
                    styles.item,
                    isActive && styles.itemActive,
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Ionicons name={item.icon} size={20} color={colors.text} />
                  <Text style={styles.itemText}>{item.label}</Text>
                </Pressable>
              );
            })}
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.bgPrimary, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", paddingHorizontal: 16,
  },
  left: { flexDirection: "row", alignItems: "center", gap: 12 },
  brand: { color: colors.text, fontWeight: "800", fontSize: 16, letterSpacing: 0.5 },
  right: { flexDirection: "row", alignItems: "center", gap: 14 },
  user: { flexDirection: "row", alignItems: "center", gap: 4 },
  userName: { color: colors.text, fontWeight: "600" },
  drawer: {
    position: "absolute", top: 0, bottom: 0, left: 0, width: DRAWER_W,
    backgroundColor: colors.bgSecondary, paddingHorizontal: 12,
  },
  drawerHead: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 8, marginBottom: 18,
  },
  drawerTitle: { color: colors.text, fontWeight: "800", fontSize: 18 },
  item: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13,
    paddingHorizontal: 14, borderRadius: 12, marginBottom: 6,
  },
  itemActive: { backgroundColor: colors.purple },
  itemText: { color: colors.text, fontWeight: "700", fontSize: 15 },
});