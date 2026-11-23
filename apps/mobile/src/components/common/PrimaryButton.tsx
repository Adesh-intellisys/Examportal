import {
  Pressable, Text, StyleSheet, ActivityIndicator, StyleProp, ViewStyle,
} from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  loading?: boolean;
  compact?: boolean;              // smaller button for rows with 2-3 buttons
  style?: StyleProp<ViewStyle>;
}

export default function PrimaryButton({
  title, onPress, variant = "primary", loading, compact, style,
}: Props) {
  const outline = variant === "outline";
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.compact,
        outline ? styles.outline : styles.primary,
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

const styles = StyleSheet.create({
  btn: {
    height: 42, paddingHorizontal: 24, borderRadius: 22,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderColor: colors.purple,
  },
  compact: { height: 44, paddingHorizontal: 6 },
  primary: { backgroundColor: colors.purple },
  outline: { backgroundColor: colors.text },
});