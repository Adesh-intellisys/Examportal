import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

// section heading with the purple accent bar
export default function SectionTitle({ children }: { children: string }) {
  return (
    <View style={styles.row}>
      <LinearGradient colors={[colors.purple, colors.purpleLight]} style={styles.bar} />
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  bar: { width: 5, height: 20, borderRadius: 3 },
  text: { ...typography.heading, fontSize: 17, color: colors.heading, flexShrink: 1 },
});