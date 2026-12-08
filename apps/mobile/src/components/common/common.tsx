import { ComponentProps, ReactNode, useEffect, useRef } from "react";
import {
  ActivityIndicator, Animated, DimensionValue, Pressable, StyleProp, StyleSheet,
  Text, TextInput, View, ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type IconName = ComponentProps<typeof Ionicons>["name"];

/* =====================================================
   Pill
   ===================================================== */
export type Tone = "purple" | "green" | "orange" | "blue" | "red";

const PILL_COLORS: Record<Tone, { bg: string; fg: string }> = {
  purple: { bg: "rgba(105,87,255,0.15)", fg: colors.purple },
  green: { bg: "rgba(0,184,148,0.18)", fg: colors.green },
  orange: { bg: "rgba(255,170,36,0.2)", fg: "#B36B00" },
  blue: { bg: "rgba(22,133,255,0.15)", fg: colors.blue },
  red: { bg: "rgba(255,92,92,0.18)", fg: colors.danger },
};

// colour is picked from the label when no tone is given
export const PILL_TONE: Record<string, Tone> = {
  JEE: "purple", NEET: "green", CET: "orange", FMGE: "blue",
  Free: "green", Premium: "purple", Pro: "blue", Annual: "orange",
  Active: "green", Inactive: "red", Cancelled: "red", Expired: "orange",
};

export function Pill({ label, tone }: { label: string; tone?: Tone }) {
  const t = PILL_COLORS[tone ?? PILL_TONE[label] ?? "purple"];
  return (
    <View style={[pillStyles.pill, { backgroundColor: t.bg }]}>
      <Text style={[pillStyles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const pillStyles = StyleSheet.create({
  pill: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 10, alignSelf: "flex-start" },
  text: { fontSize: 11, fontWeight: "700" },
});

/* =====================================================
   Chip
   ===================================================== */
interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  check?: boolean; // show a tick when selected
}

export function Chip({ label, selected, onPress, check }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        chipStyles.chip,
        selected && chipStyles.on,
        pressed && { transform: [{ scale: 0.95 }] },
      ]}
    >
      {check && selected && (
        <Ionicons name="checkmark" size={14} color={colors.text} style={{ marginRight: 4 }} />
      )}
      <Text style={[chipStyles.text, selected && { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const chipStyles = StyleSheet.create({
  chip: {
    flexDirection: "row", alignItems: "center", height: 36, paddingHorizontal: 16,
    borderRadius: 18, borderWidth: 1.5, borderColor: colors.purple, backgroundColor: colors.text,
  },
  on: { backgroundColor: colors.purple },
  text: { fontSize: 13, fontWeight: "700", color: colors.purple },
});

/* =====================================================
   ActionButton
   ===================================================== */
interface ActionButtonProps {
  title: string;
  onPress: () => void;
  icon?: IconName;
  kind?: "primary" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ActionButton({
  title, onPress, icon, kind = "primary", loading, disabled, style,
}: ActionButtonProps) {
  const fg = kind === "primary" ? colors.text : kind === "danger" ? colors.danger : colors.purple;
  const border = kind === "danger" ? colors.danger : colors.purple;
  const bg = kind === "primary" ? colors.purple : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        actionStyles.btn,
        { backgroundColor: bg, borderColor: border },
        kind === "primary" && actionStyles.shadow,
        pressed && { transform: [{ scale: 0.95 }], opacity: 0.9 },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={15} color={fg} style={{ marginRight: 6 }} />}
          <Text numberOfLines={1} style={[actionStyles.text, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const actionStyles = StyleSheet.create({
  btn: {
    height: 40, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5,
    flexDirection: "row", alignItems: "center", justifyContent: "center",
  },
  shadow: {
    shadowColor: colors.purple, shadowOpacity: 0.35, shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  text: { fontSize: 13, fontWeight: "700" },
});

/* =====================================================
   PrimaryButton
   ===================================================== */
interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  loading?: boolean;
  compact?: boolean; // smaller button for rows with 2-3 buttons
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  title, onPress, variant = "primary", loading, compact, style,
}: PrimaryButtonProps) {
  const outline = variant === "outline";
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        primaryStyles.btn,
        compact && primaryStyles.compact,
        outline ? primaryStyles.outline : primaryStyles.primary,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.purple : colors.text} />
      ) : (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={[
            typography.button,
            compact && { fontSize: 13 },
            { color: outline ? colors.purple : colors.text },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const primaryStyles = StyleSheet.create({
  btn: {
    height: 42, paddingHorizontal: 24, borderRadius: 22,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderColor: colors.purple,
  },
  compact: { height: 44, paddingHorizontal: 6 },
  primary: { backgroundColor: colors.purple },
  outline: { backgroundColor: colors.text },
});

/* =====================================================
   FormField
   ===================================================== */
interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
}

export function FormField({ label, value, onChangeText }: FormFieldProps) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={fieldStyles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={fieldStyles.input}
        placeholderTextColor="#999"
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: { ...typography.label, color: colors.purple, marginBottom: 6 },
  input: {
    height: 42, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 14, color: colors.heading, backgroundColor: colors.text,
  },
});

/* =====================================================
   FadeInView
   ===================================================== */
interface FadeInViewProps {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function FadeInView({ delay = 0, style, children }: FadeInViewProps) {
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 450, delay, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View
      style={[
        style,
        { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/* =====================================================
   Skeleton
   ===================================================== */
interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

// grey block that gently pulses while data loads
export function Skeleton({ width = "100%", height = 14, radius = 8, style }: SkeletonProps) {
  const v = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius, backgroundColor: "#E4E1FA", opacity: v }, style]}
    />
  );
}

/* =====================================================
   LoadingView
   ===================================================== */
export function LoadingView() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" color={colors.purple} />
    </View>
  );
}