import {
  ReactNode, createContext, useCallback, useContext, useEffect, useRef, useState,
} from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

type ToastType = "success" | "error" | "info";

interface ToastOptions {
  type?: ToastType;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface Item extends Required<Pick<ToastOptions, "type" | "duration">> {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

type ToastFn = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ToastFn>(() => {});

// toast("Saved")
// toast("Plan deleted", { actionLabel: "Undo", onAction: () => {...} })
export const useToast = () => useContext(ToastContext);

const ICON: Record<ToastType, { name: "checkmark-circle" | "close-circle" | "information-circle"; color: string }> = {
  success: { name: "checkmark-circle", color: "#35E0B8" },
  error: { name: "close-circle", color: "#FF8A8A" },
  info: { name: "information-circle", color: "#7FC0FF" },
};

function ToastItem({ item, onDone }: { item: Item; onDone: (id: number) => void }) {
  const v = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(1)).current;
  const closing = useRef(false);

  const dismiss = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(v, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onDone(item.id));
  }, []);

  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    Animated.timing(bar, { toValue: 0, duration: item.duration, useNativeDriver: false }).start();
    const t = setTimeout(dismiss, item.duration);
    return () => clearTimeout(t);
  }, []);

  const icon = ICON[item.type];

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        },
      ]}
    >
      <Ionicons name={icon.name} size={20} color={icon.color} />
      <Text style={styles.msg} numberOfLines={2}>{item.message}</Text>
      {item.actionLabel && (
        <Pressable
          style={styles.action}
          onPress={() => {
            item.onAction?.();
            dismiss();
          }}
        >
          <Text style={styles.actionText}>{item.actionLabel}</Text>
        </Pressable>
      )}
      <Pressable onPress={dismiss} hitSlop={10}>
        <Ionicons name="close" size={16} color="rgba(255,255,255,0.6)" />
      </Pressable>
      <Animated.View
        style={[
          styles.bar,
          { width: bar.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) },
        ]}
      />
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const insets = useSafeAreaInsets();

  const toast = useCallback<ToastFn>((message, options = {}) => {
    const { type = "success", actionLabel, onAction, duration = actionLabel ? 5000 : 3000 } = options;
    setItems((list) => [
      ...list.slice(-2),
      { id: Date.now() + Math.random(), message, type, actionLabel, onAction, duration },
    ]);
  }, []);

  const remove = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  return (
    <ToastContext.Provider value={toast}>
      <View style={{ flex: 1 }}>
        {children}
        <View pointerEvents="box-none" style={[styles.stack, { bottom: insets.bottom + 16 }]}>
          {items.map((t) => (
            <ToastItem key={t.id} item={t} onDone={remove} />
          ))}
        </View>
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  stack: { position: "absolute", left: 12, right: 12, gap: 8 },
  toast: {
    flexDirection: "row", alignItems: "center", gap: 10, overflow: "hidden",
    backgroundColor: colors.bgPrimary, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13,
    shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  msg: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "600" },
  action: { backgroundColor: "rgba(255,255,255,0.16)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  actionText: { color: colors.text, fontWeight: "800", fontSize: 12 },
  bar: { position: "absolute", left: 0, bottom: 0, height: 3, backgroundColor: colors.purpleLight },
});