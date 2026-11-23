import { Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  check?: boolean; // show a tick when selected
}

export default function Chip({ label, selected, onPress, check }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.on,
        pressed && { transform: [{ scale: 0.95 }] },
      ]}
    >
      {check && selected && (
        <Ionicons name="checkmark" size={14} color={colors.text} style={{ marginRight: 4 }} />
      )}
      <Text style={[styles.text, selected && { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row", alignItems: "center", height: 36, paddingHorizontal: 16,
    borderRadius: 18, borderWidth: 1.5, borderColor: colors.purple, backgroundColor: colors.text,
  },
  on: { backgroundColor: colors.purple },
  text: { fontSize: 13, fontWeight: "700", color: colors.purple },
});