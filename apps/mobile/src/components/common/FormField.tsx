import { View, Text, TextInput, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

interface Props {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
}

export default function FormField({ label, value, onChangeText }: Props) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        placeholderTextColor="#999"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.label, color: colors.purple, marginBottom: 6 },
  input: {
    height: 42, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 14, color: colors.heading, backgroundColor: colors.text,
  },
});