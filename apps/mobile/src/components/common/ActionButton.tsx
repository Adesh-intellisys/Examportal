import { ComponentProps } from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

type IconName = ComponentProps<typeof Ionicons>["name"];

interface Props {
  title: string;
  onPress: () => void;
  icon?: IconName;
  kind?: "primary" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function ActionButton({
  title, onPress, icon, kind = "primary", loading, disabled, style,
}: Props) {
  const fg = kind === "primary" ? colors.text : kind === "danger" ? colors.danger : colors.purple;
  const border = kind === "danger" ? colors.danger : colors.purple;
  const bg = kind === "primary" ? colors.purple : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, borderColor: border },
        kind === "primary" && styles.shadow,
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
          <Text numberOfLines={1} style={[styles.text, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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