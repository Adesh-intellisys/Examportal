import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";

export type Tone = "purple" | "green" | "orange" | "blue" | "red";

const TONES: Record<Tone, { bg: string; fg: string }> = {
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

export default function Pill({ label, tone }: { label: string; tone?: Tone }) {
  const t = TONES[tone ?? PILL_TONE[label] ?? "purple"];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 10, alignSelf: "flex-start" },
  text: { fontSize: 11, fontWeight: "700" },
});